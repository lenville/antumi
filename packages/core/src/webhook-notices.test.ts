import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  CORE_FEATURES, MOBILE_METHODS, MOBILE_NOTIFICATIONS, WebhookKind, WebhookSave, rpcSchemas,
  type Conversation, type Webhook
} from '@antumi/protocol'
import { CredentialStore } from './credential-store'
import type { PublicResponse } from './public-post'
import { WebhookNotices } from './webhook-notices'

const url = 'https://open.feishu.cn/open-apis/bot/v2/hook/hidden-token'
const secret = 'private-signature-key'
const input = WebhookSave.parse({ url, secret, platform: 'feishu', name: 'Team' })
const waiting: Conversation = {
  id: '11111111-1111-4111-8111-111111111111', title: 'Chat', titleLocked: false, agent: 'claude',
  workspacePath: '/project/work', projectPaths: ['/project/work'], managedWorkspace: false, sessionId: 's', createdAt: 1, updatedAt: 1,
  chat: { turn: 'awaiting', request: { requestId: 'a', kind: 'approval', title: 'private command', tool: 'Bash', decisions: ['allow'], open: 1 } }
}
const running: Conversation = { ...waiting, chat: { turn: 'running' } }
const finished: Conversation = { ...running, chat: { turn: 'idle' }, lastTurn: { stageId: 's', id: 'end', state: 'completed' } }
const crashed: Conversation = { ...running, sessionId: null, lastExit: { code: 1, at: 1 } }
const failure = { id: 'failure', conversationId: running.id, kind: 'turn' as const, reason: 'credentials-invalid' as const }
const ok = { status: 200, body: '{"code":0}' }

it('defaults to title and omits routine completions, with no phone access', () => {
  expect(input.content).toBe('title')
  expect(input.kinds).toEqual(['waiting', 'finishedAsking', 'workFailed', 'crashed'])
  expect(CORE_FEATURES).toContain('webhook-notices')
  expect(Object.keys(MOBILE_METHODS).some((key) => key.startsWith('webhooks.'))).toBe(false)
  expect(MOBILE_NOTIFICATIONS.has('webhooks.changed')).toBe(false)
})

describe('WebhookNotices', () => {
  let dir: string
  let file: string
  let store: CredentialStore
  let service: WebhookNotices
  let posts: string[]
  let results: Webhook[][]
  let response: PublicResponse | Error
  let reply: string

  async function start() {
    store = new CredentialStore(path.join(dir, 'credentials.json'))
    await store.load()
    service = new WebhookNotices(file, store, {
      changed: (list) => results.push(list),
      turnReply: () => reply,
      post: async (_url, body) => {
        posts.push(body.toString())
        if (response instanceof Error) throw response
        return response
      }
    })
    await service.load()
  }

  beforeEach(async () => {
    vi.useFakeTimers()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    dir = mkdtempSync(path.join(tmpdir(), 'webhook-'))
    file = path.join(dir, 'webhooks.json')
    posts = []
    results = []
    reply = 'done'
    response = ok
    await start()
  })
  afterEach(async () => {
    await service.stop()
    vi.restoreAllMocks()
    vi.useRealTimers()
    rmSync(dir, { recursive: true, force: true })
  })

  const change = (conversation: Conversation) => service.conversationChanged(conversation, () => false)
  const first = () => service.list()[0]!
  async function tick(ms = 1000) {
    await vi.advanceTimersByTimeAsync(ms)
    await service['writes']
    await vi.advanceTimersByTimeAsync(0)
  }

  it('only exposes credential presence across saves, RPC results, broadcasts, disk settings and errors', async () => {
    await service.save(input)
    const { id } = first()
    await service.save({ ...input, id, url: undefined, secret: undefined, name: 'Another' })
    expect(store.get('webhook', id)?.payload).toEqual({ url, secret })
    await expect(service.save({ ...input, id, url: 'https://user:secret@hidden-token' })).rejects.toThrow('webhook-url')
    response = { status: 200, body: JSON.stringify({ code: 19021, msg: url + secret }) }
    const trial = await service.test(id)
    expect(rpcSchemas['webhooks.test'].result.parse(trial)).toMatchObject({ reason: 'signature', code: 19021 })
    expect(first()).toMatchObject({ hasUrl: true, hasSecret: true, last: { reason: 'signature', code: 19021 } })
    response = new Error(url + secret)
    service.test(id)
    await tick()
    expect(first().last?.reason).toBe('network')
    const list = service.list()
    expect(rpcSchemas['webhooks.list'].result.parse(list)).toEqual(list)
    expect(JSON.stringify([list, trial, results, vi.mocked(console.warn).mock.calls, readFileSync(file, 'utf8')])).not.toMatch(/hidden-token|private-signature-key|测试通知/)
    await service.save({ ...input, id, url: url + 'new', secret: 'new-value' })
    expect(store.get('webhook', id)?.payload.secret).toBe('new-value')
    await service.save({ ...input, id, url: undefined, secret: null })
    expect(store.get('webhook', id)?.payload).toEqual({ url: url + 'new' })
    await service.delete(id)
    expect(store.instances('webhook')).toEqual([])
    expect(service.list()).toEqual([])
  })

  it('serializes simultaneous edits, caps at five and leaves settings intact on credential failure', async () => {
    vi.spyOn(store, 'set').mockRejectedValueOnce(new Error(url))
    await expect(service.save(input)).rejects.toThrow('webhook-storage')
    expect(service.list()).toEqual([])
    await Promise.all(Array.from({ length: 5 }, () => service.save(input)))
    await expect(service.save(input)).rejects.toThrow('webhook-limit')
    expect(service.list()).toHaveLength(5)
  })

  it('records nothing without an enabled destination and drops state on disable', async () => {
    service.seed([running])
    change(waiting)
    service.workFailed(failure)
    expect(service['seen'].size).toBe(0)
    await service.save({ ...input, enabled: false })
    change(running)
    await service.save({ ...input, id: first().id })
    change(waiting)
    expect(posts).toEqual([])
    await service.save({ ...input, enabled: false, id: first().id })
    expect(service['seen'].size).toBe(0)
  })

  it('seeds only waiting requests, deduplicates per destination for 30s and skips resolved requests', async () => {
    await service.save(input)
    service.seed([waiting, { ...finished, id: 'two' }, { ...crashed, id: 'three' }])
    await tick(0)
    expect(posts).toHaveLength(1)
    await service.save({ ...input, content: 'minimal' })
    change(running)
    change(waiting)
    await tick()
    expect(posts).toHaveLength(2)
    expect(posts[1]).not.toContain('Chat')
    await tick(30_000)
    change(running)
    change(waiting)
    await tick(0)
    expect(posts).toHaveLength(4)
    change(running)
    change({ ...waiting, chat: { turn: 'awaiting' } })
    change(running)
    await tick()
    expect(posts).toHaveLength(4)
  })

  it('keeps a pending question separate from a plain completion and suppresses a second notice for the same turn', async () => {
    await service.save({ ...input, content: 'excerpt', kinds: WebhookKind.options })
    change(running)
    change({ ...finished, chat: { turn: 'idle', request: {
      kind: 'question', tool: null, requestId: 'question', title: 'Which option?', async: true, decisions: [], open: 1
    } } })
    change(running)
    change(finished)
    await tick()
    expect(posts).toHaveLength(1)
    expect(posts[0]).toContain('Which option?')
  })

  it('paces DingTalk separately and cancels queued tests on replacement and deletion', async () => {
    const ding = { ...input, platform: 'dingtalk' as const, url: 'https://oapi.dingtalk.com/robot/send?access_token=aa' }
    await service.save(ding)
    const { id } = first()
    response = { status: 200, body: '{"errcode":0}' }
    await service.test(id)
    const second = service.test(id)
    await tick(2999)
    expect(posts).toHaveLength(1)
    await tick(1)
    expect(await second).toMatchObject({ reason: 'sent' })
    const queued = service.test(id)
    await service.save({ ...ding, id, url: ding.url + 'other' })
    expect(await queued).toBeNull()
    const replaced = service.test(id)
    await service.delete(id)
    expect(await replaced).toBeNull()
    await tick(3000)
    expect(posts).toHaveLength(2)
  })

  it('deduplicates completions and failures but reports every crash', async () => {
    await service.save({ ...input, kinds: WebhookKind.options })
    for (let i = 0; i < 2; i++) {
      change(running)
      change(finished)
      service.workFailed(failure)
      change(crashed)
      await tick(0)
      await tick()
      await tick()
      await tick(31_000)
    }
    expect(posts.filter((post) => post.includes('意外退出'))).toHaveLength(2)
    expect(posts.filter((post) => post.includes('工作失败'))).toHaveLength(1)
    expect(posts.filter((post) => post.includes('本轮结束'))).toHaveLength(1)
  })

  it('redacts titles and excerpts, never sends approval commands or deep links', async () => {
    await service.save({ ...input, content: 'excerpt', kinds: WebhookKind.options })
    reply = 'Review /project/work/foo sk-12345678901234567890123 <@all> [open](https://evil.example)'
    service.seed([{ ...waiting, title: reply }])
    change({ ...finished, title: reply })
    await tick()
    expect(posts).toHaveLength(2)
    expect(posts.join('')).not.toMatch(/private command|\/project|sk-|evil|<@|antumi:\/\//)
    expect(posts[1]).toContain('Review work/foo')
    expect(posts[1]).toContain('在 Antumi 手机 App 或电脑上处理')
  })

  it('shares the queue with tests, evicts finished first then oldest and keeps the last 20', async () => {
    await service.save({ ...input, kinds: WebhookKind.options })
    service.test(first().id)
    change(running)
    for (let i = 0; i < 21; i++) {
      if (i === 1) change(finished)
      change({ ...running, title: 'task-' + i + '!' })
      service.workFailed({ ...failure, id: String(i) })
    }
    await tick(999)
    expect(posts).toHaveLength(1)
    await tick(1)
    for (let i = 0; i < 20; i++) await tick()
    expect(posts).toHaveLength(21)
    for (let i = 1; i <= 20; i++) expect(posts[i]).toContain('task-' + i + '!')
  })

  it('waits for the rate limit without counting a failure, persists the tenth failure and resumes explicitly', async () => {
    await service.save(input)
    const { id } = first()
    response = { status: 500, body: '' }
    for (let i = 0; i < 9; i++) {
      service.test(id)
      await tick()
    }
    response = { status: 429, body: '', retryAfter: '7' }
    service.test(id)
    await tick(0)
    expect(first()).toMatchObject({ paused: false, last: { reason: 'limited' } })
    response = { status: 500, body: '' }
    await tick(6999)
    expect(posts).toHaveLength(10)
    await tick(1)
    expect(first().paused).toBe(true)
    await service.stop()
    await start()
    expect(first()).toMatchObject({ paused: true, last: { status: 500 } })
    service.seed([waiting])
    expect(posts).toHaveLength(11)
    await service.resume(id)
    response = ok
    service.test(id)
    await tick(0)
    expect(first()).toMatchObject({ paused: false, last: { reason: 'sent' } })
  })
})
