import { gte, valid } from 'semver'
import { z } from 'zod'
import { chooseOption, configOptions, type RaccoonChoice, type RaccoonModel, sessionMeta, settleChoice } from './raccoon-models'

// What Antumi's Raccoon bridge (raccoon-bridge-main.ts) does to the ACP between Antumi and
// box-agent-acp. box-agent takes a session's model, thinking level and permission mode only as
// _meta when the session is opened (session/new, session/load, session/resume) and sends no session
// config, so the bridge:
// - adds that _meta to every opening, and the config Antumi reads to the answer;
// - answers session/set_config_option itself, by resuming the session with the new _meta (resume
//   replays nothing) and only then saying it took the value;
// - leaves out what box-agent sends its own app: action_hint blocks at the end of a reply (its
//   buttons to the app's settings) and updates of tool calls that never started, which carry its
//   bookkeeping (llm-output-*, agent-activity-*, turn-usage-*, progress) rather than a tool;
// - ties its permission requests to the call they hold up: box-agent names one only by its scope
//   (perm-filesystem-user_home), which Antumi would show as a stray request with nothing to say what
//   it is for. With one call unfinished that is the one it guards; with several there is no telling,
//   and the request stands alone. Either way it says the path it asks for and why.

type Id = string | number
const Frame = z.looseObject({ id: z.union([z.string(), z.number()]).optional(), method: z.string().optional(), params: z.unknown().optional(), result: z.unknown().optional(), error: z.unknown().optional() })
const Initialized = z.object({ agentInfo: z.object({ version: z.string() }) })
const Opening = z.looseObject({ sessionId: z.string().optional(), cwd: z.string(), _meta: z.record(z.string(), z.unknown()).optional(), additionalDirectories: z.array(z.string()).optional() })
const SetOption = z.looseObject({ sessionId: z.string(), configId: z.string(), value: z.string() })
const SessionParams = z.looseObject({ sessionId: z.string() })
const Update = z.looseObject({ sessionId: z.string(), update: z.looseObject({ sessionUpdate: z.string(), toolCallId: z.string().optional(), status: z.string().nullish(), content: z.looseObject({ type: z.string(), text: z.string().optional() }).optional() }) })
const PermissionRequest = z.looseObject({ sessionId: z.string(), toolCall: z.looseObject({ toolCallId: z.string(), rawInput: z.looseObject({ type: z.literal('permission_request'), path: z.string().optional().catch(undefined), requested_scope: z.string().optional().catch(undefined), reason: z.string().optional().catch(undefined) }) }) })

const OPENING = new Set(['session/new', 'session/load', 'session/resume'])
const HINT = '```action_hint'
const FENCE = '```'

// The longest end of text that could be the start of marker.
function heldTail(text: string, marker: string): number {
  for (let length = Math.min(marker.length - 1, text.length); length > 0; length--) {
    if (marker.startsWith(text.slice(text.length - length))) return length
  }
  return 0
}

// Takes action_hint blocks out of a reply streamed in pieces: a piece that may start one is held
// until the next says whether it does.
export class ActionHintFilter {
  private held = ''
  private inHint = false

  push(text: string): string {
    this.held += text
    let out = ''
    for (;;) {
      if (!this.inHint) {
        const at = this.held.indexOf(HINT)
        if (at >= 0) {
          out += this.held.slice(0, at)
          this.held = this.held.slice(at + HINT.length)
          this.inHint = true
          continue
        }
        const keep = heldTail(this.held, HINT)
        out += this.held.slice(0, this.held.length - keep)
        this.held = this.held.slice(this.held.length - keep)
        return out
      }
      const end = this.held.indexOf(FENCE)
      if (end >= 0) {
        this.held = this.held.slice(end + FENCE.length)
        this.inHint = false
        continue
      }
      this.held = this.held.slice(this.held.length - heldTail(this.held, FENCE))
      return out
    }
  }

  // What was held at the end of a reply: text that never became a block; a block never closed goes.
  flush(): string {
    const rest = this.inHint ? '' : this.held
    this.held = ''
    this.inHint = false
    return rest
  }
}

// running: calls started and not yet finished, in the order they started.
type Session = { cwd: string; choice: RaccoonChoice; extraDirs: readonly string[]; started: Set<string>; running: string[]; hints: ActionHintFilter }

export class RaccoonBridge {
  private readonly sessions = new Map<string, Session>()
  // Openings Antumi asked for, by request id, until box-agent answers.
  private readonly opening = new Map<string, { sessionId?: string; cwd: string; choice: RaccoonChoice; extraDirs: readonly string[] }>()
  // Antumi's prompts, by request id: the session whose held reply goes out before the answer.
  private readonly prompts = new Map<string, string>()
  // The bridge's own resumes, by its request id: the set_config_option each answers.
  private readonly applying = new Map<string, { answer: Id; sessionId: string; choice: RaccoonChoice }>()
  private next = 0
  private initializeId?: Id
  private camelCase = false

  constructor(
    private readonly models: readonly RaccoonModel[],
    private readonly revision: string | null,
    private readonly start: Partial<RaccoonChoice>,
    private readonly toAgent: (frame: unknown) => void,
    private readonly toClient: (frame: unknown) => void
  ) {}

  private meta(choice: RaccoonChoice, extraDirs: readonly string[]): Record<string, unknown> {
    const meta = sessionMeta(choice, this.models, this.revision, this.camelCase)
    if (!extraDirs.length) return meta
    return this.camelCase
      ? { ...meta, filesystemPolicy: { allowedDirectories: extraDirs } }
      : { ...meta, filesystem_policy: { allowed_directories: extraDirs } }
  }

  // A frame from Antumi.
  fromClient(frame: unknown): void {
    const parsed = Frame.safeParse(frame).data
    if (!parsed?.method || parsed.id === undefined) { this.toAgent(frame); return }
    const key = String(parsed.id)
    if (parsed.method === 'initialize') this.initializeId = parsed.id
    if (OPENING.has(parsed.method)) {
      const params = Opening.safeParse(parsed.params).data
      if (!params) { this.toAgent(frame); return }
      const known = params.sessionId ? this.sessions.get(params.sessionId) : undefined
      const choice = known?.choice ?? settleChoice(this.start, this.models)
      const extraDirs = params.additionalDirectories ?? []
      this.opening.set(key, { ...(params.sessionId ? { sessionId: params.sessionId } : {}), cwd: params.cwd, choice, extraDirs })
      // A loaded session's history comes before the answer, and is filtered as the rest.
      if (params.sessionId && !known) this.sessions.set(params.sessionId, { cwd: params.cwd, choice, extraDirs, started: new Set(), running: [], hints: new ActionHintFilter() })
      // Its MCP servers come from the file the bridge wrote; it ignores those named here.
      this.toAgent({ ...parsed, params: { ...params, mcpServers: [], _meta: { ...params._meta, ...this.meta(choice, extraDirs) } } })
      return
    }
    if (parsed.method === 'session/set_config_option') { this.setOption(parsed.id, parsed.params); return }
    if (parsed.method === 'session/prompt') {
      const sessionId = SessionParams.safeParse(parsed.params).data?.sessionId
      if (sessionId) this.prompts.set(key, sessionId)
    }
    this.toAgent(frame)
  }

  private setOption(id: Id, raw: unknown): void {
    const params = SetOption.safeParse(raw).data
    const session = params ? this.sessions.get(params.sessionId) : undefined
    if (!params || !session) { this.toClient({ jsonrpc: '2.0', id, error: { code: -32602, message: 'Unknown session' } }); return }
    const choice = chooseOption(session.choice, params.configId, params.value, this.models)
    if (!choice) { this.toClient({ jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown value ${params.value} for ${params.configId}` } }); return }
    if (JSON.stringify(this.meta(choice, session.extraDirs)) === JSON.stringify(this.meta(session.choice, session.extraDirs))) {
      session.choice = choice
      this.toClient({ jsonrpc: '2.0', id, result: { configOptions: configOptions(choice, this.models) } })
      return
    }
    const own = `antumi-raccoon-${++this.next}`
    this.applying.set(own, { answer: id, sessionId: params.sessionId, choice })
    this.toAgent({ jsonrpc: '2.0', id: own, method: 'session/resume', params: { sessionId: params.sessionId, cwd: session.cwd, mcpServers: [], _meta: this.meta(choice, session.extraDirs) } })
  }

  // A frame from box-agent.
  fromAgent(frame: unknown): void {
    const parsed = Frame.safeParse(frame).data
    if (!parsed) { this.toClient(frame); return }
    if (parsed.id !== undefined && !parsed.method) {
      const key = String(parsed.id)
      if (parsed.id === this.initializeId) {
        // box-agent 1.0.9 rejects the earlier snake_case keys with -32602.
        const version = valid(Initialized.safeParse(parsed.result).data?.agentInfo.version)
        this.camelCase = version !== null && gte(version, '1.0.9')
        this.initializeId = undefined
      }
      const applying = this.applying.get(key)
      if (applying) {
        this.applying.delete(key)
        const session = this.sessions.get(applying.sessionId)
        if (parsed.error !== undefined || !session) { this.toClient({ jsonrpc: '2.0', id: applying.answer, error: parsed.error ?? { code: -32603, message: 'Session closed' } }); return }
        session.choice = applying.choice
        this.toClient({ jsonrpc: '2.0', id: applying.answer, result: { configOptions: configOptions(applying.choice, this.models) } })
        return
      }
      const opening = this.opening.get(key)
      if (opening) {
        this.opening.delete(key)
        const result = z.looseObject({ sessionId: z.string().optional() }).safeParse(parsed.result).data
        // A new session is named in the answer; a loaded or resumed one goes on under its id.
        const sessionId = result?.sessionId ?? opening.sessionId
        if (parsed.error === undefined && result) {
          if (sessionId) this.sessions.set(sessionId, { started: new Set(), running: [], hints: new ActionHintFilter(), ...this.sessions.get(sessionId), cwd: opening.cwd, choice: opening.choice, extraDirs: opening.extraDirs })
          this.toClient({ ...parsed, result: { ...result, configOptions: configOptions(opening.choice, this.models) } })
          return
        }
      }
      const prompted = this.prompts.get(key)
      if (prompted !== undefined) {
        this.prompts.delete(key)
        const session = this.sessions.get(prompted)
        const rest = session?.hints.flush()
        if (rest) this.toClient({ jsonrpc: '2.0', method: 'session/update', params: { sessionId: prompted, update: { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: rest } } } })
        session?.started.clear()
        if (session) session.running = []
      }
      this.toClient(frame)
      return
    }
    if (parsed.method === 'session/request_permission') {
      const request = PermissionRequest.safeParse(parsed.params).data
      if (request) {
        const running = this.sessions.get(request.sessionId)?.running ?? []
        const held = running.length === 1 ? running[0] : undefined
        const { path, requested_scope: scope, reason } = request.toolCall.rawInput
        const asked = [path, scope].filter(Boolean).join(' · ')
        const said = [asked, reason].filter(Boolean).join('\n')
        const content = said ? { content: [{ type: 'content', content: { type: 'text', text: said } }] } : {}
        // Besides the call's id only what is asked for: a title or input would overwrite what the
        // call's card shows.
        this.toClient({ ...parsed, params: { ...request, toolCall: held ? { toolCallId: held, ...content } : { ...request.toolCall, ...(asked ? { title: asked } : {}), ...content } } })
        return
      }
    }
    if (parsed.method === 'session/update') {
      const update = Update.safeParse(parsed.params).data
      const session = update ? this.sessions.get(update.sessionId) : undefined
      if (update && session) {
        const { sessionUpdate, toolCallId, status } = update.update
        if (sessionUpdate === 'tool_call' && toolCallId) {
          session.started.add(toolCallId)
          if (status !== 'completed' && status !== 'failed') session.running.push(toolCallId)
        }
        if (sessionUpdate === 'tool_call_update' && toolCallId && !session.started.has(toolCallId)) return
        if (toolCallId && (status === 'completed' || status === 'failed')) session.running = session.running.filter((id) => id !== toolCallId)
        const content = update.update.content
        if (sessionUpdate === 'agent_message_chunk' && content?.type === 'text' && content.text !== undefined) {
          const text = session.hints.push(content.text)
          if (!text) return
          if (text !== content.text) {
            this.toClient({ ...parsed, params: { ...update, update: { ...update.update, content: { ...content, text } } } })
            return
          }
        }
      }
    }
    this.toClient(frame)
  }
}
