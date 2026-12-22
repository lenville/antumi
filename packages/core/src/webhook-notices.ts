import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import {
  MAX_WEBHOOKS, Webhook, conversationAlert, conversationWaiting,
  type Conversation, type WebhookKind, type WebhookResult, type WebhookSave, type WorkFailureNotice
} from '@antumi/protocol'
import { readJsonIfExists, writePrivateJson } from '@antumi/protocol/node'
import type { CredentialStore } from './credential-store'
import { alertText, harmonyBody, noticeTitle, pushText, type TurnReply } from './notice-text'
import { publicPost } from './public-post'
import { Rejection } from './rejection'
import { webhookGap, webhookRequest, webhookResult, webhookUrl } from './webhook-platforms'

const Settings = Webhook.omit({ hasUrl: true, hasSecret: true }).extend({ failures: z.number().int().nonnegative() })
type Settings = z.infer<typeof Settings>
const File = z.object({ version: z.literal(1), hooks: z.array(Settings).max(MAX_WEBHOOKS) })

type Pending = {
  kind: WebhookKind | 'test'
  message: string
  waiting?: { id: string; requestId?: string }
  tested?: (result: WebhookResult | null) => void
}

class Destination {
  readonly sent = new Map<string, number>()
  readonly queue: Pending[] = []
  timer?: NodeJS.Timeout
  sending = false
  editing = false
  next = 0

  constructor(public settings: Settings) {}

  get active() { return this.settings.enabled && !this.settings.paused }

  remember(key: string, gap = Infinity): boolean {
    const last = this.sent.get(key)
    if (last !== undefined && Date.now() - last < gap) return false
    this.sent.set(key, Date.now())
    if (this.sent.size > 500) this.sent.delete(this.sent.keys().next().value!)
    return true
  }

  clear(): void {
    clearTimeout(this.timer)
    this.timer = undefined
    for (const item of this.queue.splice(0)) item.tested?.(null)
    this.sent.clear()
  }
}

type Options = {
  changed: (list: Webhook[]) => void
  turnReply?: TurnReply
  conversations?: () => Conversation[]
  post?: typeof publicPost
}

export class WebhookNotices {
  private readonly hooks = new Map<string, Destination>()
  private readonly seen = new Map<string, Conversation>()
  private writes = Promise.resolve()
  private enabled = false

  constructor(private readonly file: string, private readonly credentials: CredentialStore, private readonly options: Options) {}

  async load(): Promise<void> {
    const raw = await readJsonIfExists(this.file)
    if (raw === undefined) return
    for (const settings of File.parse(raw).hooks) this.hooks.set(settings.id, new Destination(settings))
    this.enabled = [...this.hooks.values()].some((hook) => hook.active)
  }

  async stop(): Promise<void> {
    await this.writes
    for (const hook of this.hooks.values()) hook.clear()
    this.hooks.clear()
    this.enabled = false
    this.seen.clear()
  }

  list(): Webhook[] {
    return Array.from(this.hooks.values(), ({ settings }) => {
      const { failures, ...fields } = settings
      const payload = this.credentials.get('webhook', fields.id)?.payload
      return { ...fields, hasUrl: !!payload?.url, hasSecret: !!payload?.secret }
    })
  }

  private get(id: string): Destination {
    const hook = this.hooks.get(id)
    if (!hook) throw new Rejection('webhook-missing')
    return hook
  }

  // Results and edits share the same file. Network requests never hold up an edit.
  private write(change: () => Promise<void>): Promise<void> {
    const next = this.writes.then(change).catch((error: unknown) => {
      throw error instanceof Rejection ? error : new Rejection('webhook-storage')
    })
    this.writes = next.catch(() => {})
    return next
  }

  private persist(id: string, replacement?: Settings): Promise<void> {
    const hooks = Array.from(this.hooks.values(), (hook) => hook.settings)
    const index = hooks.findIndex((entry) => entry.id === id)
    hooks.splice(index < 0 ? hooks.length : index, 1, ...(replacement ? [replacement] : []))
    return writePrivateJson(this.file, { version: 1, hooks })
  }

  private changed(): void {
    const wasEnabled = this.enabled
    this.enabled = [...this.hooks.values()].some((hook) => hook.active)
    if (!this.enabled) this.seen.clear()
    else if (!wasEnabled) {
      for (const conversation of this.options.conversations?.() ?? []) this.seen.set(conversation.id, conversation)
    }
    this.options.changed(this.list())
  }

  save(input: WebhookSave): Promise<void> {
    return this.write(async () => {
      const old = input.id ? this.get(input.id) : undefined
      if (!old && this.hooks.size >= MAX_WEBHOOKS) throw new Rejection('webhook-limit')
      const id = input.id ?? randomUUID()
      const record = this.credentials.get('webhook', id)
      const url = input.url ?? record?.payload.url
      const { platform, name, kinds, content, enabled } = input
      if (!url || !webhookUrl(platform, url)) throw new Rejection('webhook-url')
      const same = old?.settings.platform === platform
      const secret = input.secret === undefined && same ? record?.payload.secret : input.secret
      if (secret && (platform === 'wecom' || platform === 'slack')) throw new Rejection('webhook-secret')
      const settings: Settings = {
        id, name, platform, enabled, kinds, content, paused: old?.settings.paused ?? false,
        failures: old?.settings.failures ?? 0, last: same && record?.payload.url === url ? old?.settings.last ?? null : null
      }
      const payload: Record<string, string> = { url }
      if (secret) payload.secret = secret
      await this.replace(id, old, settings, () => this.credentials.set('webhook', id, {
        kind: 'webhook', payload, account: null, updatedAt: Date.now()
      }))
    })
  }

  delete(id: string): Promise<void> {
    return this.write(() => this.replace(id, this.get(id), undefined, () => this.credentials.delete('webhook', id)))
  }

  resume(id: string): Promise<void> {
    return this.write(async () => {
      const hook = this.get(id)
      const settings = { ...hook.settings, paused: false, failures: 0, enabled: true }
      await this.persist(id, settings)
      hook.settings = settings
      this.changed()
    })
  }

  private async replace(id: string, old: Destination | undefined, settings: Settings | undefined, update: () => Promise<void>) {
    const previous = this.credentials.get('webhook', id)
    if (old) old.editing = true
    try {
      await update()
      try {
        await this.persist(id, settings)
      } catch (error) {
        if (previous) await this.credentials.set('webhook', id, previous)
        else await this.credentials.delete('webhook', id)
        throw error
      }
      old?.clear()
      if (settings) {
        const hook = new Destination(settings)
        hook.next = old?.next ?? 0
        this.hooks.set(id, hook)
      } else this.hooks.delete(id)
      this.changed()
    } finally {
      if (old && this.hooks.get(id) === old) {
        old.editing = false
        this.schedule(old)
      }
    }
  }

  seed(conversations: readonly Conversation[]): void {
    if (!this.enabled) return
    for (const conversation of conversations) {
      this.seen.set(conversation.id, conversation)
      if (conversationWaiting(conversation)) this.notify('waiting', conversation)
    }
  }

  conversationChanged(conversation: Conversation, inSquad: (id: string) => boolean): void {
    if (!this.enabled) return
    const before = this.seen.get(conversation.id)
    this.seen.set(conversation.id, conversation)
    const kind = conversationAlert(before, conversation, inSquad)
    if (kind) this.notify(kind, conversation)
  }

  conversationDeleted(id: string): void { this.seen.delete(id) }

  workFailed(notice: WorkFailureNotice): void {
    if (this.enabled) this.notify('workFailed', this.seen.get(notice.conversationId), notice)
  }

  private notify(kind: WebhookKind, conversation?: Conversation, failure?: WorkFailureNotice): void {
    const turn = kind === 'finished' || kind === 'finishedAsking' ? conversation?.lastTurn : null
    const requestId = conversation?.chat?.request?.requestId
    const key = failure ? `failure:${failure.id}` : turn ? `${conversation?.id}:turn:${turn.stageId}:${turn.id}`
      : `${conversation?.id}:${kind}:${requestId ?? ''}`
    let title: string | undefined
    let excerpt: string | undefined
    for (const hook of this.hooks.values()) {
      const { kinds, content } = hook.settings
      if (!hook.active || !kinds.includes(kind)) continue
      if (kind !== 'crashed' && !hook.remember(key, turn || failure ? Infinity : 30_000)) continue
      if (conversation && content !== 'minimal') title ??= noticeTitle(conversation, true)
      const heading = title && content !== 'minimal' ? `${title} · ${alertText[kind]}` : pushText(kind)
      const lines = [`Antumi：${heading}`]
      if (content === 'excerpt') {
        if (failure) {
          if (failure.reason) lines.push(failure.reason === 'credentials-invalid' ? '凭据失效' : '模型不可用')
        } else if (conversation && kind !== 'workFailed') {
          excerpt ??= harmonyBody(conversation, kind, this.options.turnReply)
          if (excerpt !== alertText[kind]) lines.push(excerpt)
        }
      }
      this.enqueue(hook, { kind, message: lines.join('\n'),
        waiting: kind === 'waiting' && conversation ? { id: conversation.id, requestId } : undefined })
    }
  }

  test(id: string): Promise<WebhookResult | null> {
    const hook = this.get(id)
    if (hook.settings.paused) throw new Rejection('webhook-paused')
    return new Promise((tested) => this.enqueue(hook, { kind: 'test', message: 'Antumi：这是一条测试通知', tested }))
  }

  private enqueue(hook: Destination, item: Pending): void {
    hook.queue.push(item)
    if (hook.queue.length > 20) this.trim(hook)
    this.schedule(hook)
  }

  private trim(hook: Destination): void {
    const index = hook.queue.findIndex((entry) => entry.kind === 'finished')
    hook.queue.splice(Math.max(0, index), 1)[0]?.tested?.(null)
  }

  private current(item: Pending): boolean {
    if (!item.waiting) return true
    const chat = this.seen.get(item.waiting.id)
    return !!chat && conversationWaiting(chat) && chat.chat?.request?.requestId === item.waiting.requestId
  }

  private schedule(hook: Destination): void {
    if (hook.sending || hook.timer || hook.editing || !hook.queue.length) return
    const delay = hook.next - Date.now()
    if (delay > 0) {
      hook.timer = setTimeout(() => { hook.timer = undefined; this.schedule(hook) }, delay)
      hook.timer.unref()
      return
    }
    let item = hook.queue.shift()
    while (item && !this.current(item)) item = hook.queue.shift()
    if (!item) return
    hook.sending = true
    hook.next = Date.now() + webhookGap(hook.settings.platform)
    void this.send(hook, item).finally(() => {
      hook.sending = false
      this.schedule(hook)
    })
  }

  private async send(hook: Destination, item: Pending) {
    const { id, platform } = hook.settings
    const payload = this.credentials.get('webhook', id)?.payload
    const stopped = () => this.hooks.get(id) !== hook || hook.editing || !this.current(item)
    let response = null
    try {
      if (payload?.url && webhookUrl(platform, payload.url)) {
        const message = item.message + '\n在 Antumi 手机 App 或电脑上处理'
        const { url, body } = webhookRequest(platform, payload.url, payload.secret, message, Date.now())
        response = await (this.options.post ?? publicPost)(url, Buffer.from(JSON.stringify(body)), {
          headers: { 'Content-Type': 'application/json' }, readBody: true, stopped
        })
      }
    } catch { /* Transport errors can contain the signed URL. */ }
    if (response === false && stopped()) return item.tested?.(null)
    const { result, retryMs } = webhookResult(platform, response, Date.now())
    await this.write(async () => {
      if (this.hooks.get(id) !== hook) return
      let failures = hook.settings.failures
      if (retryMs !== undefined) {
        hook.next = Math.max(hook.next, Date.now() + retryMs)
        hook.queue.unshift({ ...item, tested: undefined })
        if (hook.queue.length > 20) this.trim(hook)
      } else failures = result.reason === 'sent' ? 0 : failures + 1
      if (result.reason !== 'sent') console.warn('[antumi-core] webhook', id, platform, result.status, result.code, result.reason)
      hook.settings = { ...hook.settings, failures, paused: failures >= 10, last: result }
      if (hook.settings.paused) hook.clear()
      try { await this.persist(id, hook.settings) } finally { this.changed() }
    }).catch(() => console.warn('[antumi-core] webhook', id, platform, 'storage'))
    item.tested?.(this.hooks.get(id) === hook ? result : null)
  }
}
