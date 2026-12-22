import { randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { z } from 'zod'
import { ACP_LITERAL_PROMPT } from '../acp/acp-dialect'

// PenguinHarness runs an Agent inside its own local server and serves it over its Agent API (AMSP):
// `POST /agents/:project/:agent/runs` streams one run's records as SSE, a new conversation is named
// by its first `session_meta`, and the conversation continues by the `session_id` the next run
// sends. A tool call the agent's approval mode leaves for an answer waits on the Session's approvals
// resource until the caller allows or denies it. This bridge speaks ACP to Antumi on stdio's other
// side and AMSP here, as the ACP server PenguinHarness does not ship would have, so Antumi's
// generic ACP driver runs it. No process or socket: penguin-bridge-main.ts gives it the connection
// and the stdio.
//
// The run request names only the Session and the input: the folder a conversation works in is the
// Workspace on the Agent's API tab, fixed per Session. The bridge refuses a run whose
// session_meta names another workspace than the session/cwd Antumi opened it with. Which ACP
// Session became which AMSP Session is kept in `sessionsFile` (Antumi's conversation folder),
// so a later stage of the same conversation loads and continues the same AMSP Session.

export type PenguinFetch = (input: string, init?: RequestInit) => Promise<Response>

export type PenguinBridgeOptions = {
  // The Agent API base URL, e.g. http://localhost:7364/api/amsp/v1
  baseUrl: string
  // <projectId>/<agentId>
  agentId: string
  // The key from the Agent's API tab; null for keyless access.
  apiKey: string | null
  // Where the ACP Session id → AMSP Session id map is kept across stages; omitted, only in memory.
  sessionsFile?: string
  send: (frame: unknown) => void
  version?: string
  fetchImpl?: PenguinFetch
}

class AcpError extends Error {
  constructor(readonly code: number, message: string) { super(message) }
}

const Frame = z.looseObject({ id: z.union([z.string(), z.number()]).optional(), method: z.string().optional(), params: z.unknown().optional(), result: z.unknown().optional(), error: z.unknown().optional() })
const Opening = z.looseObject({ cwd: z.string().catch(''), mcpServers: z.array(z.unknown()).catch([]), sessionId: z.string().optional() })
const SessionRef = z.looseObject({ sessionId: z.string() })
const PromptBlock = z.looseObject({ type: z.string(), text: z.string().optional(), data: z.string().optional(), mimeType: z.string().optional() })
const Prompt = z.looseObject({ sessionId: z.string(), prompt: z.array(PromptBlock), _meta: z.looseObject({ [ACP_LITERAL_PROMPT]: z.boolean().optional() }).nullish() })
const ModeChange = z.looseObject({ sessionId: z.string(), modeId: z.string() })
const Outcome = z.looseObject({ outcome: z.looseObject({ outcome: z.string(), optionId: z.string().optional() }) })
const ErrorBody = z.looseObject({ error: z.looseObject({ code: z.string().optional(), message: z.string().optional() }) })

const Envelope = z.looseObject({
  type: z.string(),
  payload: z.looseObject({ type: z.string().optional() }),
  origin: z.array(z.string()).optional()
})

// model_msg payloads this bridge reads; anything else is ignored.
const PartialText = z.looseObject({ type: z.literal('partial_text'), event_type: z.string().optional(), text: z.string().catch('') })
const FullText = z.looseObject({ type: z.literal('text'), role: z.string().optional(), text: z.string().catch('') })
const PartialThinking = z.looseObject({ type: z.literal('partial_thinking'), event_type: z.string().optional(), thinking: z.string().catch('') })
const FullThinking = z.looseObject({ type: z.literal('thinking'), thinking: z.string().catch('') })
const PartialToolCall = z.looseObject({ type: z.literal('partial_tool_call'), event_type: z.string().optional(), name: z.string().catch(''), arguments: z.string().catch(''), tool_call_id: z.string() })
const FullToolCall = z.looseObject({ type: z.literal('tool_call'), name: z.string().catch(''), arguments: z.string().catch(''), tool_call_id: z.string() })
const PartialToolOutput = z.looseObject({ type: z.literal('partial_tool_call_output'), event_type: z.string().optional(), output: z.string().catch(''), tool_call_id: z.string() })
const FullToolOutput = z.looseObject({ type: z.literal('tool_call_output'), output: z.string().catch(''), status: z.string().catch('completed'), tool_call_id: z.string() })

const SessionMeta = z.looseObject({ session_id: z.string(), model_context_window: z.union([z.number(), z.string()]).optional(), workspace: z.string().optional() })
// The usage of the latest model request: what fills the context now (session.total is the
// conversation's running sum over all requests, not its context use).
const TokenUsage = z.looseObject({ request: z.looseObject({ total: z.number().catch(0) }).optional() })
const RequestEnd = z.looseObject({ status: z.string(), error_code: z.string().optional(), error_message: z.string().optional(), retry_in_ms: z.number().optional() })
const Abort = z.looseObject({ error_code: z.string().optional(), error_message: z.string().optional() })

const Approvals = z.looseObject({
  approvals: z.array(z.looseObject({
    tool_call: z.looseObject({ name: z.string().catch('tool'), arguments: z.string().catch(''), tool_call_id: z.string() }),
    origin: z.array(z.string()).optional()
  })).catch([])
})

// The approval API takes only allow or deny: nothing is granted for later calls, so the card
// offers only "allow once" and "reject".
const OPTIONS = [
  { optionId: 'once', kind: 'allow_once', name: 'Allow once' },
  { optionId: 'reject', kind: 'reject_once', name: 'Reject' }
]

// PenguinHarness tool names mapped to the ACP kinds Antumi shows.
function kindOf(name: string): string {
  const lower = name.toLowerCase()
  if (/(exec|bash|shell|terminal|command|run_code)/.test(lower)) return 'execute'
  if (/(write|edit|patch|create_file|delete)/.test(lower)) return 'edit'
  if (/(read|list|cat|file)/.test(lower)) return 'read'
  if (/(search|grep|glob|find)/.test(lower)) return 'search'
  if (/(fetch|http|web|browse)/.test(lower)) return 'fetch'
  return 'other'
}

const ToolInput = z.looseObject({ path: z.string().optional(), file_path: z.string().optional(), filePath: z.string().optional() })

function locationsOf(name: string, input: unknown): { path: string }[] {
  const record = ToolInput.safeParse(input).data
  const file = record?.path ?? record?.file_path ?? record?.filePath ?? null
  return file && kindOf(name) !== 'execute' ? [{ path: file }] : []
}

function parseArguments(raw: string): unknown {
  try { return JSON.parse(raw) } catch { return raw }
}

// The same folder, as two paths name it: links (junctions, symlinks) resolved, and case-folded
// where Windows does not tell the case of a path apart.
function canonicalFolder(folder: string): string {
  try {
    return realpathSync.native(folder)
  } catch {
    return path.resolve(folder)
  }
}

export function sameFolder(a: string, b: string): boolean {
  const left = canonicalFolder(a)
  const right = canonicalFolder(b)
  return process.platform === 'win32' ? left.toLowerCase() === right.toLowerCase() : left === right
}

const sleep = (ms: number, signal?: AbortSignal) => new Promise<void>((resolve) => {
  const timer = setTimeout(resolve, ms)
  signal?.addEventListener('abort', () => { clearTimeout(timer); resolve() }, { once: true })
})

type ToolCallState = { name: string; output: string }

type Session = {
  id: string
  cwd: string
  amspId: string | null
  contextWindow: number | null
  busy: boolean
  cancelled: boolean
  error: string | null
  // The run stream ended with [DONE].
  done: boolean
  // A task_begin was not closed by a task_end: the server failed while driving that task.
  taskOpen: boolean
  // A session_meta named a workspace that is cwd.
  workspaceChecked: boolean
  // The last streamed message of each kind, so its complete record is not shown twice.
  streamedText: boolean
  streamedThinking: boolean
  toolCalls: Map<string, ToolCallState>
  answered: Set<string>
  // The current run's request, to drop it when there is no AMSP Session id to abort through yet.
  runAbort: AbortController | null
}

// One SSE event: its name (control frames only), id and joined data lines.
type SseEvent = { event?: string; id?: string; data: string }

function parseSseEvent(block: string): SseEvent | null {
  let event: string | undefined
  let id: string | undefined
  const data: string[] = []
  for (const line of block.split('\n')) {
    if (!line || line.startsWith(':')) continue
    const colon = line.indexOf(':')
    const field = colon < 0 ? line : line.slice(0, colon)
    let value = colon < 0 ? '' : line.slice(colon + 1)
    if (value.startsWith(' ')) value = value.slice(1)
    if (field === 'event') event = value
    else if (field === 'id') id = value
    else if (field === 'data') data.push(value)
  }
  if (data.length === 0 && event === undefined) return null
  return { event, id, data: data.join('\n') }
}

function httpError(status: number, body: string): string {
  let code: string | undefined
  let message: string | undefined
  try {
    const parsed = ErrorBody.safeParse(JSON.parse(body)).data
    code = parsed?.error.code
    message = parsed?.error.message
  } catch {
    // not JSON: use the body text as is
  }
  if (status === 401) return 'PenguinHarness 拒绝了 API key（401）：请检查环境变量 PENGUIN_AGENT_KEY，并确认 Base URL 用 localhost 而不是 127.0.0.1'
  if (status === 403 && code === 'agent_api_disabled') return 'PenguinHarness 服务器的 Agent API 已关闭（设置 → 服务器 → Agent API）'
  if (status === 404 && code === 'agent_not_found') return 'PenguinHarness 找不到这个 Agent 的 API：请确认 Agent ID，并在它的「API」标签页开启访问'
  return `PenguinHarness 返回 ${status}${code ? ` (${code})` : ''}：${message ?? (body.slice(0, 300) || '请求失败')}`
}

export class PenguinBridge {
  private readonly sessions = new Map<string, Session>()
  private readonly asked = new Map<string, (result: unknown) => void>()
  // ACP Session id → AMSP Session id, read from sessionsFile at start and written on each new one.
  private readonly known: Record<string, string> = {}
  private permissionSerial = 0

  constructor(private readonly options: PenguinBridgeOptions) {
    if (options.sessionsFile) {
      try {
        const parsed = z.record(z.string(), z.string()).safeParse(JSON.parse(readFileSync(options.sessionsFile, 'utf8')))
        if (parsed.success) Object.assign(this.known, parsed.data)
      } catch {
        // No file yet: the first conversation writes it.
      }
    }
  }

  // A frame from Antumi's ACP driver.
  async receive(raw: unknown): Promise<void> {
    const frame = Frame.safeParse(raw).data
    if (!frame) return
    if (frame.method === undefined) {
      if (frame.id !== undefined) this.asked.get(String(frame.id))?.(frame.result ?? null)
      return
    }
    if (frame.id === undefined) {
      if (frame.method === 'session/cancel') await this.cancel(SessionRef.parse(frame.params).sessionId).catch(() => {})
      return
    }
    const id = frame.id
    try {
      this.options.send({ jsonrpc: '2.0', id, result: await this.handle(frame.method, frame.params) })
    } catch (error) {
      this.options.send({ jsonrpc: '2.0', id, error: { code: error instanceof AcpError ? error.code : -32603, message: error instanceof Error ? error.message : String(error) } })
    }
  }

  private async handle(method: string, params: unknown): Promise<unknown> {
    switch (method) {
      case 'initialize':
        return {
          protocolVersion: 1,
          agentCapabilities: { loadSession: true, promptCapabilities: { image: true, embeddedContext: false } },
          authMethods: [],
          agentInfo: { name: 'antumi-penguin-bridge', version: this.options.version ?? '0' }
        }
      case 'session/new': return this.open(Opening.parse(params))
      case 'session/load': return this.load(Opening.parse(params))
      case 'session/set_mode': {
        ModeChange.parse(params)
        return {}
      }
      case 'session/set_config_option':
        return { configOptions: [] }
      case 'session/prompt': return this.prompt(Prompt.parse(params))
      default: throw new AcpError(-32601, `Method not found: ${method}`)
    }
  }

  private session(id: string): Session {
    const session = this.sessions.get(id)
    if (!session) throw new AcpError(-32602, `Session not found: ${id}`)
    return session
  }

  private open(params: z.infer<typeof Opening>): { sessionId: string } {
    const id = `penguin-${randomUUID()}`
    this.sessions.set(id, this.newSession(id, params.cwd))
    return { sessionId: id }
  }

  // Continues the AMSP Session this ACP Session became, from sessionsFile. Unknown: session not
  // found, and Antumi starts a handoff.
  private load(params: z.infer<typeof Opening>): Record<string, never> {
    const id = params.sessionId
    if (!id) throw new AcpError(-32602, 'sessionId is required')
    const amspId = this.known[id] ?? null
    if (!amspId) throw new AcpError(-32602, `Session not found: ${id}`)
    this.sessions.set(id, this.newSession(id, params.cwd, amspId))
    return {}
  }

  private newSession(id: string, cwd: string, amspId: string | null = null): Session {
    return {
      id, cwd, amspId, contextWindow: null, busy: false, cancelled: false, error: null, done: false, taskOpen: false,
      workspaceChecked: false, streamedText: false, streamedThinking: false, toolCalls: new Map(), answered: new Set(), runAbort: null
    }
  }

  // The run that answers one prompt: everything it streams becomes session/update notifications,
  // the approvals it waits on become session/request_permission requests, and the prompt resolves
  // once [DONE] closes the run.
  private async prompt(params: z.infer<typeof Prompt>): Promise<{ stopReason: string }> {
    const session = this.session(params.sessionId)
    if (session.busy) throw new AcpError(-32603, 'PenguinHarness 仍在运行这个会话的上一轮')
    // A run's input is a string for text alone, or items: text blocks joined into one text item,
    // then one image_url item per ACP image block (a data: URL, within the API's inline cap).
    const text = params.prompt.flatMap((block) => block.type === 'text' && block.text ? [block.text] : []).join('\n')
    const images = params.prompt.flatMap((block) => block.type === 'image' && block.data && block.mimeType
      ? [{ type: 'image_url' as const, image_url: `data:${block.mimeType};base64,${block.data}` }]
      : [])
    if (!text.trim() && images.length === 0) throw new AcpError(-32602, 'Input is required')
    const input: string | Array<{ type: 'text'; text: string } | { type: 'image_url'; image_url: string }> = images.length === 0
      ? text
      : [...(text.trim() ? [{ type: 'text' as const, text }] : []), ...images]
    session.busy = true
    session.cancelled = false
    session.error = null
    session.done = false
    session.taskOpen = false
    session.streamedText = false
    session.streamedThinking = false
    session.toolCalls.clear()
    session.answered.clear()
    const controller = new AbortController()
    session.runAbort = controller
    try {
      const body = { input, ...(session.amspId ? { session_id: session.amspId } : {}) }
      let response: Response
      try {
        response = await this.request(`/agents/${this.agentPath()}/runs`, 'POST', body, controller.signal)
      } catch (error) {
        if (session.cancelled) return { stopReason: 'cancelled' }
        throw error
      }
      if (!response.ok) {
        const text = await response.text().catch(() => '')
        throw new AcpError(-32603, httpError(response.status, text))
      }
      if (!response.body) throw new AcpError(-32603, 'PenguinHarness 没有返回事件流')
      const polling = this.pollApprovals(session, controller.signal).catch(() => {})
      try {
        await this.readRun(session, response.body)
      } catch (error) {
        if (!session.cancelled && !session.error) throw error
      } finally {
        controller.abort()
        await polling
      }
      if (session.error) throw new AcpError(-32603, session.error)
      if (!session.cancelled) {
        // The API docs: a body that ends without [DONE] means the connection broke and the run's
        // outcome is unknown; a last task_begin with no task_end means the server failed driving it.
        if (!session.done) throw new AcpError(-32603, 'PenguinHarness 的事件流在结束前断开（没有收到 [DONE]），这次运行的结果未知')
        if (session.taskOpen) throw new AcpError(-32603, 'PenguinHarness 的这次运行没有正常结束（最后一个任务没有结束记录），服务端可能出错')
      }
      return { stopReason: session.cancelled ? 'cancelled' : 'end_turn' }
    } finally {
      session.runAbort = null
      session.busy = false
    }
  }

  private async readRun(session: Session, body: ReadableStream<Uint8Array>): Promise<void> {
    const reader = body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    try {
      for (;;) {
        let chunkDone = false
        let value: Uint8Array | undefined
        try {
          const chunk = await reader.read()
          chunkDone = chunk.done
          value = chunk.value
        } catch (error) {
          if (session.cancelled || session.error) return
          throw error
        }
        if (chunkDone || value === undefined) return
        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n').replace(/\r/g, '\n')
        let end: number
        while ((end = buffer.indexOf('\n\n')) >= 0) {
          const block = buffer.slice(0, end)
          buffer = buffer.slice(end + 2)
          const event = parseSseEvent(block)
          if (!event) continue
          // A named event is a control frame (ping); only unnamed events carry records.
          if (event.event !== undefined) continue
          if (event.data === '[DONE]') { session.done = true; return }
          let parsed: unknown
          try { parsed = JSON.parse(event.data) } catch { continue }
          this.record(session, parsed)
        }
      }
    } finally {
      reader.cancel().catch(() => {})
    }
  }

  // One AMSP record of the main conversation (a subagent's, which carries origin, is left out).
  private record(session: Session, raw: unknown): void {
    const envelope = Envelope.safeParse(raw).data
    if (!envelope || envelope.origin?.length) return
    if (envelope.type === 'session_meta') {
      const meta = SessionMeta.safeParse(envelope.payload).data
      if (!meta) return
      if (!session.workspaceChecked && session.cwd && meta.workspace && !sameFolder(meta.workspace, session.cwd)) {
        // Not adopted: the next prompt must not continue a Session that works in another folder.
        session.error = `PenguinHarness 的会话工作区是 ${meta.workspace}，与 Antumi 的目录 ${session.cwd} 不一致：Agent API 的工作区由 Agent 的「API」标签页决定，不能按会话指定。请把那里设为 Antumi 的工作目录后再试`
        session.runAbort?.abort()
        return
      }
      session.workspaceChecked = true
      session.amspId = meta.session_id
      this.remember(session)
      const size = Number(meta.model_context_window)
      if (Number.isFinite(size) && size > 0) session.contextWindow = size
      return
    }
    if (envelope.type === 'model_msg') {
      this.modelMessage(session, envelope.payload)
      return
    }
    if (envelope.type === 'event_msg') this.eventMessage(session, envelope.payload)
  }

  // Remembers which AMSP Session this ACP Session became, for a later stage to load.
  private remember(session: Session): void {
    if (!session.amspId || !this.options.sessionsFile || this.known[session.id] === session.amspId) return
    this.known[session.id] = session.amspId
    try {
      mkdirSync(path.dirname(this.options.sessionsFile), { recursive: true })
      writeFileSync(this.options.sessionsFile, `${JSON.stringify(this.known, null, 2)}\n`)
    } catch {
      // Remembering is best effort: the conversation still continues in this process.
    }
  }

  private modelMessage(session: Session, payload: Record<string, unknown>): void {
    switch (payload.type) {
      case 'partial_text': {
        const part = PartialText.parse(payload)
        if ((part.event_type === 'delta' || part.event_type === 'start') && part.text) {
          session.streamedText = true
          this.update(session.id, { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: part.text } })
        }
        return
      }
      case 'text': {
        const full = FullText.parse(payload)
        if (full.role === 'assistant' && !session.streamedText && full.text) this.update(session.id, { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: full.text } })
        if (full.role === 'assistant') session.streamedText = false
        return
      }
      case 'partial_thinking': {
        const part = PartialThinking.parse(payload)
        if ((part.event_type === 'delta' || part.event_type === 'start') && part.thinking) {
          session.streamedThinking = true
          this.update(session.id, { sessionUpdate: 'agent_thought_chunk', content: { type: 'text', text: part.thinking } })
        }
        return
      }
      case 'thinking': {
        const full = FullThinking.parse(payload)
        if (!session.streamedThinking && full.thinking) this.update(session.id, { sessionUpdate: 'agent_thought_chunk', content: { type: 'text', text: full.thinking } })
        session.streamedThinking = false
        return
      }
      case 'partial_tool_call': {
        const part = PartialToolCall.parse(payload)
        if (!session.toolCalls.has(part.tool_call_id)) {
          session.toolCalls.set(part.tool_call_id, { name: part.name, output: '' })
          this.update(session.id, { sessionUpdate: 'tool_call', toolCallId: part.tool_call_id, title: part.name, kind: kindOf(part.name), status: 'pending', locations: [], rawInput: {} })
        }
        return
      }
      case 'tool_call': {
        const call = FullToolCall.parse(payload)
        if (!session.toolCalls.has(call.tool_call_id)) {
          session.toolCalls.set(call.tool_call_id, { name: call.name, output: '' })
          this.update(session.id, { sessionUpdate: 'tool_call', toolCallId: call.tool_call_id, title: call.name, kind: kindOf(call.name), status: 'pending', locations: [], rawInput: {} })
        }
        const args = parseArguments(call.arguments)
        this.update(session.id, { sessionUpdate: 'tool_call_update', toolCallId: call.tool_call_id, status: 'in_progress', title: call.name, kind: kindOf(call.name), rawInput: args, locations: locationsOf(call.name, args) })
        return
      }
      case 'partial_tool_call_output': {
        const part = PartialToolOutput.parse(payload)
        const state = session.toolCalls.get(part.tool_call_id)
        if (!state) return
        if (part.event_type === 'delta' || part.event_type === 'start') {
          state.output += part.output
          if (state.output) this.update(session.id, { sessionUpdate: 'tool_call_update', toolCallId: part.tool_call_id, status: 'in_progress', kind: kindOf(state.name), content: [{ type: 'content', content: { type: 'text', text: state.output } }] })
        }
        return
      }
      case 'tool_call_output': {
        const out = FullToolOutput.parse(payload)
        const state = session.toolCalls.get(out.tool_call_id)
        const name = state?.name ?? 'tool'
        const status = out.status === 'completed' ? 'completed' : 'failed'
        this.update(session.id, { sessionUpdate: 'tool_call_update', toolCallId: out.tool_call_id, status, kind: kindOf(name), title: name, content: [{ type: 'content', content: { type: 'text', text: out.output } }], rawOutput: out.output })
        return
      }
      default: return
    }
  }

  private eventMessage(session: Session, payload: Record<string, unknown>): void {
    switch (payload.type) {
      case 'token_usage': {
        const usage = TokenUsage.safeParse(payload).data
        if (session.contextWindow) this.update(session.id, { sessionUpdate: 'usage_update', used: usage?.request?.total ?? 0, size: session.contextWindow })
        return
      }
      case 'task_begin': {
        session.taskOpen = true
        return
      }
      case 'task_end': {
        session.taskOpen = false
        return
      }
      case 'request_end': {
        const end = RequestEnd.safeParse(payload).data
        if (!end || end.status === 'completed') return
        // A retryable attempt announces its own retry: the run goes on.
        if (end.retry_in_ms !== undefined) return
        if (end.status === 'aborted') return
        session.error = `${end.error_code ? `${end.error_code}: ` : ''}${end.error_message ?? end.status}`
        return
      }
      case 'abort': {
        // Antumi's own stop ends the turn as cancelled; one the server made (max_turns, a stop in
        // PenguinHarness itself) is shown with its reason.
        if (session.cancelled || session.error) return
        const abort = Abort.safeParse(payload).data
        const reason = abort?.error_message ?? abort?.error_code
        session.error = `PenguinHarness 中止了这次运行${reason ? `：${reason}` : ''}`
        return
      }
      default: return
    }
  }

  // Asks Antumi about every call left waiting on the approvals resource for this run. The
  // approvals resource long-polls: a call appears as soon as it waits, and the loop answers each
  // one once, then goes back to waiting until the run ends.
  private async pollApprovals(session: Session, signal: AbortSignal): Promise<void> {
    while (!signal.aborted) {
      if (!session.amspId) { await sleep(150, signal); continue }
      let response: Response
      try {
        response = await this.request(`/sessions/${encodeURIComponent(session.amspId)}/approvals?wait=30`, 'GET', undefined, signal)
      } catch {
        if (signal.aborted) return
        await sleep(500, signal)
        continue
      }
      if (!response.ok) { await sleep(500, signal); continue }
      const body = Approvals.safeParse(await response.json().catch(() => null)).data
      for (const item of body?.approvals ?? []) {
        if (item.origin?.length) continue
        const call = item.tool_call
        if (session.answered.has(call.tool_call_id)) continue
        session.answered.add(call.tool_call_id)
        await this.askPermission(session, call, signal)
      }
    }
  }

  private async askPermission(session: Session, call: { name: string; arguments: string; tool_call_id: string }, signal: AbortSignal): Promise<void> {
    const id = `penguin-permission-${++this.permissionSerial}`
    const args = parseArguments(call.arguments)
    const answered = new Promise<unknown>((resolve) => {
      this.asked.set(id, resolve)
      signal.addEventListener('abort', () => resolve(null), { once: true })
    })
    this.options.send({
      jsonrpc: '2.0', id, method: 'session/request_permission', params: {
        sessionId: session.id,
        toolCall: { toolCallId: call.tool_call_id, status: 'pending', title: call.name, rawInput: args, kind: kindOf(call.name), locations: locationsOf(call.name, args) },
        options: OPTIONS
      }
    })
    const outcome = Outcome.safeParse(await answered).data?.outcome
    this.asked.delete(id)
    if (!session.amspId) return
    const allow = outcome?.outcome === 'selected' && outcome.optionId === 'once'
    await this.request(`/sessions/${encodeURIComponent(session.amspId)}/approvals/${encodeURIComponent(call.tool_call_id)}`, 'POST', { decision: allow ? 'allow' : 'deny' }).catch(() => {})
  }

  private async cancel(id: string): Promise<void> {
    const session = this.sessions.get(id)
    if (!session) return
    session.cancelled = true
    if (session.amspId) {
      await this.request(`/sessions/${encodeURIComponent(session.amspId)}/abort`, 'POST').catch(() => {})
      return
    }
    // The run's first stream names the AMSP Session (session_meta); before that there is no id
    // to abort through the Session. Disconnecting the run aborts it, the API docs say.
    session.runAbort?.abort()
  }

  private update(sessionId: string, update: Record<string, unknown>): void {
    this.options.send({ jsonrpc: '2.0', method: 'session/update', params: { sessionId, update } })
  }

  private agentPath(): string {
    return this.options.agentId.split('/').map(encodeURIComponent).join('/')
  }

  private headers(): Record<string, string> {
    const headers: Record<string, string> = { accept: 'text/event-stream, application/json' }
    if (this.options.apiKey) headers.authorization = `Bearer ${this.options.apiKey}`
    return headers
  }

  private request(route: string, method: 'GET' | 'POST', body?: unknown, signal?: AbortSignal): Promise<Response> {
    const headers = this.headers()
    if (body !== undefined) headers['content-type'] = 'application/json'
    const base = this.options.baseUrl.replace(/\/+$/, '')
    const impl = this.options.fetchImpl ?? fetch
    return impl(`${base}${route}`, {
      method, headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      ...(signal ? { signal } : {})
    })
  }
}
