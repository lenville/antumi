import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { PenguinBridge, type PenguinFetch } from './penguin-bridge'

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 5))
async function until<T>(look: () => T | undefined, tries = 200): Promise<T> {
  for (let i = 0; i < tries; i++) {
    const value = look()
    if (value !== undefined) return value
    await tick()
  }
  throw new Error('timed out waiting for the bridge')
}

function sse(records: unknown[], done = true): Response {
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode('event: ping\ndata: {}\n\n'))
      for (const record of records) controller.enqueue(encoder.encode(`data: ${JSON.stringify(record)}\n\n`))
      if (done) controller.enqueue(encoder.encode('data: [DONE]\n\n'))
      controller.close()
    }
  })
  return new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream' } })
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const envelope = (type: string, payload: Record<string, unknown>) => ({ timestamp: '2026-12-15T00:00:00.000Z', type, payload })
const model = (type: string, fields: Record<string, unknown> = {}) => envelope('model_msg', { type, role: 'assistant', ...fields })
const event = (type: string, fields: Record<string, unknown> = {}) => envelope('event_msg', { type, ...fields })

function makeBridge(fetchImpl: PenguinFetch, extra: { sessionsFile?: string } = {}) {
  const sent: Record<string, unknown>[] = []
  const bridge = new PenguinBridge({ baseUrl: 'http://localhost:7364/api/amsp/v1', agentId: 'demo/coder', apiKey: 'k', send: (frame) => sent.push(JSON.parse(JSON.stringify(frame))), version: '0.2.22', fetchImpl, ...extra })
  const updates = () => sent.flatMap((frame) => frame.method === 'session/update' ? [(frame.params as { update: Record<string, unknown> }).update] : [])
  const reply = (id: string | number) => sent.find((frame) => frame.id === id && frame.method === undefined) as { result?: unknown; error?: { message: string } } | undefined
  const request = (id: string | number, method: string, params: unknown) => bridge.receive({ jsonrpc: '2.0', id, method, params })
  return { bridge, sent, updates, reply, request }
}

describe('PenguinHarness bridge (AMSP)', () => {
  it('streams one run as ACP updates: session_meta names the AMSP Session, text, thinking, a tool call and its output', async () => {
    const calls: { method: string; url: string; body?: unknown }[] = []
    const records = [
      envelope('session_meta', { session_id: 'session-2026-12-15-00-00-00-abc', model_context_window: 100000, workspace: '/work' }),
      event('task_begin'),
      event('request_begin', { thinking_level: 'medium' }),
      model('partial_thinking', { event_type: 'delta', thinking: '想想' }),
      model('thinking', { thinking: '想想' }),
      model('partial_text', { event_type: 'delta', text: '你好' }),
      model('text', { text: '你好' }),
      model('partial_tool_call', { event_type: 'start', name: 'exec_command', arguments: '', tool_call_id: 'call_1' }),
      model('tool_call', { name: 'exec_command', arguments: '{"command":"ls"}', tool_call_id: 'call_1' }),
      model('partial_tool_call_output', { event_type: 'delta', output: 'README.md', tool_call_id: 'call_1' }),
      model('tool_call_output', { output: 'README.md', status: 'completed', tool_call_id: 'call_1' }),
      event('token_usage', { session: { total: 421 }, request: { total: 321, output: 20, cache_read: 0, cache_write: 0 } }),
      event('request_end', { status: 'completed' }),
      event('task_end')
    ]
    const fetchImpl: PenguinFetch = async (url, init) => {
      const route = url.replace('http://localhost:7364/api/amsp/v1', '')
      calls.push({ method: init?.method ?? 'GET', url: route, body: init?.body ? JSON.parse(String(init.body)) : undefined })
      if (route === '/agents/demo/coder/runs') return sse(records)
      if (route.includes('/approvals')) return json({ approvals: [] })
      return json({}, 404)
    }
    const { updates, reply, request } = makeBridge(fetchImpl)
    await request('new', 'session/new', { cwd: '/work', mcpServers: [] })
    const sessionId = (reply('new')?.result as { sessionId: string }).sessionId
    expect(sessionId).toMatch(/^penguin-/)

    await request('p', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: 'hi' }] })
    expect(reply('p')?.result).toEqual({ stopReason: 'end_turn' })

    const run = calls.find((call) => call.url === '/agents/demo/coder/runs')
    expect(run).toMatchObject({ method: 'POST', body: { input: 'hi' } })
    expect(run?.body).not.toHaveProperty('session_id')

    const kinds = updates().map((update) => update.sessionUpdate)
    expect(kinds).toContain('agent_thought_chunk')
    expect(kinds).toContain('agent_message_chunk')
    expect(kinds).toContain('tool_call')
    expect(updates().find((u) => u.sessionUpdate === 'agent_message_chunk' && (u.content as { text: string }).text === '你好')).toBeTruthy()
    expect(updates().find((u) => u.sessionUpdate === 'tool_call' && u.toolCallId === 'call_1' && u.title === 'exec_command' && u.kind === 'execute')).toBeTruthy()
    expect(updates().find((u) => u.sessionUpdate === 'tool_call_update' && u.toolCallId === 'call_1' && u.status === 'in_progress' && (u.rawInput as { command: string }).command === 'ls')).toBeTruthy()
    expect(updates().find((u) => u.sessionUpdate === 'tool_call_update' && u.toolCallId === 'call_1' && u.status === 'completed')).toBeTruthy()
    // Context use is the latest request's total, not the Session's cumulative sum.
    expect(updates().find((u) => u.sessionUpdate === 'usage_update' && u.used === 321 && u.size === 100000)).toBeTruthy()
    // The complete text is not shown twice after its fragments.
    expect(updates().filter((u) => u.sessionUpdate === 'agent_message_chunk')).toHaveLength(1)
  })

  it('continues the AMSP Session by the id its first stream named, and asks Antumi about a waiting tool call', async () => {
    let releaseRun: ((record: unknown) => void) | null = null
    const encoder = new TextEncoder()
    const decisions: unknown[] = []
    const runs: { body: Record<string, unknown> }[] = []
    const fetchImpl: PenguinFetch = async (url, init) => {
      const route = url.replace('http://localhost:7364/api/amsp/v1', '')
      if (route === '/agents/demo/coder/runs') {
        const body = JSON.parse(String(init?.body)) as Record<string, unknown>
        runs.push({ body })
        if (body.session_id === undefined) {
          return sse([envelope('session_meta', { session_id: 'session-1', model_context_window: 80000 }), event('task_begin'), event('task_end')])
        }
        // The second run waits on an approval: its stream stays open until the decision is posted.
        const stream = new ReadableStream<Uint8Array>({
          start(controller) {
            const push = (record: unknown) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(record)}\n\n`))
            releaseRun = (record) => { push(record); controller.enqueue(encoder.encode('data: [DONE]\n\n')); controller.close() }
            push(event('task_begin'))
            push(model('tool_call', { name: 'exec_command', arguments: '{"command":"rm -rf build"}', tool_call_id: 'call_9' }))
          }
        })
        return new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream' } })
      }
      if (route === '/sessions/session-1/approvals?wait=30') {
        return json({ approvals: [{ tool_call: { name: 'exec_command', arguments: '{"command":"rm -rf build"}', tool_call_id: 'call_9' } }] })
      }
      if (route === '/sessions/session-1/approvals/call_9') {
        decisions.push(JSON.parse(String(init?.body)))
        // The run finishes once the decision is posted.
        releaseRun?.(event('task_end'))
        return new Response(null, { status: 204 })
      }
      if (route === '/sessions/session-1/abort') return new Response(null, { status: 202 })
      return json({}, 404)
    }
    const { bridge, sent, reply, request } = makeBridge(fetchImpl)
    await request('new', 'session/new', { cwd: '/work', mcpServers: [] })
    const sessionId = (reply('new')?.result as { sessionId: string }).sessionId
    await request('p1', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: 'first' }] })
    // Not awaited: the second prompt stays open until the waiting call is decided.
    const second = request('p2', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: 'second' }] })
    // Wait for the bridge to ask about the waiting call, then allow it.
    const asked = await until(() => sent.find((frame) => frame.method === 'session/request_permission') as { id: string; params: { toolCall: { toolCallId: string; rawInput: unknown }; options: { optionId: string; kind: string }[] } } | undefined)
    expect(asked.params.toolCall.toolCallId).toBe('call_9')
    expect(asked.params.toolCall.rawInput).toEqual({ command: 'rm -rf build' })
    // The approval API takes allow or deny only: no "always allow" is offered.
    expect(asked.params.options.map((option) => option.optionId)).toEqual(['once', 'reject'])
    expect(asked.params.options.some((option) => option.kind === 'allow_always')).toBe(false)

    // Answer the permission request the way Antumi's ACP driver does.
    await bridge.receive({ jsonrpc: '2.0', id: asked.id, result: { outcome: { outcome: 'selected', optionId: 'once' } } })
    const allowed = await until(() => decisions[0] as { decision: string } | undefined)
    expect(allowed).toEqual({ decision: 'allow' })
    expect(runs[1]?.body).toEqual({ input: 'second', session_id: 'session-1' })
    await second
    expect(reply('p2')?.result).toEqual({ stopReason: 'end_turn' })
  })

  it('reports an AMSP HTTP failure as the prompt answer', async () => {
    const fetchImpl: PenguinFetch = async () => json({ error: { code: 'agent_not_found', message: 'not found' } }, 404)
    const { reply, request } = makeBridge(fetchImpl)
    await request('new', 'session/new', { cwd: '/work', mcpServers: [] })
    const sessionId = (reply('new')?.result as { sessionId: string }).sessionId
    await request('p', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: 'hi' }] })
    expect(reply('p')?.error?.message).toMatch(/API/)
  })

  it('remembers the AMSP Session in the sessions file and loads it in a later stage', async () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'antumi-penguin-'))
    try {
      const sessionsFile = path.join(dir, 'penguin', 'sessions.json')
      const bodies: Record<string, unknown>[] = []
      const fetchImpl: PenguinFetch = async (url, init) => {
        const route = url.replace('http://localhost:7364/api/amsp/v1', '')
        if (route === '/agents/demo/coder/runs') {
          bodies.push(JSON.parse(String(init?.body)))
          return sse([
            envelope('session_meta', { session_id: 'session-77', model_context_window: 80000, workspace: '/work' }),
            event('task_begin'), event('task_end')
          ])
        }
        if (route.includes('/approvals')) return json({ approvals: [] })
        return json({}, 404)
      }
      const first = makeBridge(fetchImpl, { sessionsFile })
      await first.request('new', 'session/new', { cwd: '/work', mcpServers: [] })
      const acpId = (first.reply('new')?.result as { sessionId: string }).sessionId
      await first.request('p', 'session/prompt', { sessionId: acpId, prompt: [{ type: 'text', text: 'hello' }] })
      expect(JSON.parse(readFileSync(sessionsFile, 'utf8'))).toEqual({ [acpId]: 'session-77' })

      // A new bridge process (the next stage) loads that ACP Session and continues the same AMSP Session.
      const second = makeBridge(fetchImpl, { sessionsFile })
      await second.request('init', 'initialize', { protocolVersion: 1, clientCapabilities: {} })
      expect((second.reply('init')?.result as { agentCapabilities: { loadSession: boolean } }).agentCapabilities.loadSession).toBe(true)
      await second.request('load', 'session/load', { cwd: '/work', mcpServers: [], sessionId: acpId })
      expect(second.reply('load')?.error).toBeUndefined()
      await second.request('p2', 'session/prompt', { sessionId: acpId, prompt: [{ type: 'text', text: 'again' }] })
      expect(bodies[1]).toEqual({ input: 'again', session_id: 'session-77' })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('reports a stream that ends without [DONE] and a task left unclosed', async () => {
    let mode: 'cut' | 'open' = 'cut'
    const fetchImpl: PenguinFetch = async (url) => {
      const route = url.replace('http://localhost:7364/api/amsp/v1', '')
      if (route === '/agents/demo/coder/runs') {
        if (mode === 'cut') return sse([envelope('session_meta', { session_id: 'session-1' }), event('task_begin')], false)
        return sse([envelope('session_meta', { session_id: 'session-1' }), event('task_begin'), event('request_end', { status: 'completed' })])
      }
      if (route.includes('/approvals')) return json({ approvals: [] })
      return json({}, 404)
    }
    const { reply, request } = makeBridge(fetchImpl)
    await request('new', 'session/new', { cwd: '/work', mcpServers: [] })
    const sessionId = (reply('new')?.result as { sessionId: string }).sessionId
    await request('p', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: 'hi' }] })
    expect(reply('p')?.error?.message).toMatch(/\[DONE\]/)
    mode = 'open'
    await request('p2', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: 'hi' }] })
    expect(reply('p2')?.error?.message).toMatch(/任务没有结束/)
  })

  it('aborts the run connection when cancelled before its first session_meta', async () => {
    let aborted = false
    const fetchImpl: PenguinFetch = async (url, init) => {
      const route = url.replace('http://localhost:7364/api/amsp/v1', '')
      if (route === '/agents/demo/coder/runs') {
        const stream = new ReadableStream<Uint8Array>({
          start(controller) {
            // Nothing has arrived yet. The bridge's abort drops the connection, as the API docs say
            // aborting a run does before its stream has named a Session.
            init?.signal?.addEventListener('abort', () => {
              aborted = true
              controller.error(new DOMException('aborted', 'AbortError'))
            }, { once: true })
          }
        })
        return new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream' } })
      }
      return json({}, 404)
    }
    const { bridge, reply, request } = makeBridge(fetchImpl)
    await request('new', 'session/new', { cwd: '/work', mcpServers: [] })
    const sessionId = (reply('new')?.result as { sessionId: string }).sessionId
    const pending = request('p', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: 'hi' }] })
    await tick()
    await bridge.receive({ jsonrpc: '2.0', method: 'session/cancel', params: { sessionId } })
    await pending
    expect(aborted).toBe(true)
    expect(reply('p')?.result).toEqual({ stopReason: 'cancelled' })
  })

  it('refuses a run whose session_meta names another workspace than the session', async () => {
    const bodies: unknown[] = []
    const fetchImpl: PenguinFetch = async (url, init) => {
      const route = url.replace('http://localhost:7364/api/amsp/v1', '')
      if (route === '/agents/demo/coder/runs') {
        bodies.push(JSON.parse(String(init?.body)))
        return sse([envelope('session_meta', { session_id: 'session-1', workspace: '/elsewhere' }), event('task_begin'), event('task_end')])
      }
      if (route.includes('/approvals')) return json({ approvals: [] })
      return json({}, 404)
    }
    const { reply, request } = makeBridge(fetchImpl)
    await request('new', 'session/new', { cwd: '/work', mcpServers: [] })
    const sessionId = (reply('new')?.result as { sessionId: string }).sessionId
    await request('p', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: 'hi' }] })
    expect(reply('p')?.error?.message).toMatch(/工作区/)
    // The refused Session is not continued: the next prompt starts a new one and checks again.
    await request('p2', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: 'again' }] })
    expect(bodies[1]).toEqual({ input: 'again' })
    expect(reply('p2')?.error?.message).toMatch(/工作区/)
  })

  it('reports an abort the server made, and keeps a stop Antumi asked for as cancelled', async () => {
    let cancelled = false
    const fetchImpl: PenguinFetch = async (url) => {
      const route = url.replace('http://localhost:7364/api/amsp/v1', '')
      if (route === '/agents/demo/coder/runs') {
        if (!cancelled) return sse([envelope('session_meta', { session_id: 'session-1' }), event('task_begin'), event('abort', { error_code: 'server_shutdown', error_message: 'Server is shutting down' }), event('task_end')])
        return new Response(new ReadableStream<Uint8Array>({
          start(controller) {
            const encoder = new TextEncoder()
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(envelope('session_meta', { session_id: 'session-1' }))}\n\n`))
            aborted = () => {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(event('abort', { error_code: 'user_abort' }))}\n\ndata: [DONE]\n\n`))
              controller.close()
            }
          }
        }), { status: 200, headers: { 'content-type': 'text/event-stream' } })
      }
      if (route === '/sessions/session-1/abort') { aborted(); return new Response(null, { status: 202 }) }
      // A long poll: answered after a while, as the server does, not in a tight loop.
      if (route.includes('/approvals')) { await tick(); return json({ approvals: [] }) }
      return json({}, 404)
    }
    let aborted = () => {}
    const { bridge, reply, request } = makeBridge(fetchImpl)
    await request('new', 'session/new', { cwd: '/work', mcpServers: [] })
    const sessionId = (reply('new')?.result as { sessionId: string }).sessionId
    await request('p', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: 'hi' }] })
    expect(reply('p')?.error?.message).toMatch(/Server is shutting down/)
    cancelled = true
    const pending = request('p2', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: 'long' }] })
    await tick()
    await bridge.receive({ jsonrpc: '2.0', method: 'session/cancel', params: { sessionId } })
    await pending
    expect(reply('p2')?.result).toEqual({ stopReason: 'cancelled' })
  })

  it('declares image input and sends an image as an image_url item beside its text', async () => {
    const bodies: { input: unknown }[] = []
    const fetchImpl: PenguinFetch = async (url, init) => {
      const route = url.replace('http://localhost:7364/api/amsp/v1', '')
      if (route === '/agents/demo/coder/runs') {
        bodies.push(JSON.parse(String(init?.body)))
        return sse([envelope('session_meta', { session_id: 'session-1', workspace: '/work' }), event('task_begin'), event('task_end')])
      }
      if (route.includes('/approvals')) return json({ approvals: [] })
      return json({}, 404)
    }
    const { reply, request } = makeBridge(fetchImpl)
    await request('init', 'initialize', { protocolVersion: 1, clientCapabilities: {} })
    expect((reply('init')?.result as { agentCapabilities: { promptCapabilities: { image: boolean } } }).agentCapabilities.promptCapabilities.image).toBe(true)
    await request('new', 'session/new', { cwd: '/work', mcpServers: [] })
    const sessionId = (reply('new')?.result as { sessionId: string }).sessionId
    await request('p', 'session/prompt', { sessionId, prompt: [{ type: 'text', text: '看这张' }, { type: 'image', data: 'iVBORw0KGgo=', mimeType: 'image/png' }] })
    expect(bodies[0]?.input).toEqual([
      { type: 'text', text: '看这张' },
      { type: 'image_url', image_url: 'data:image/png;base64,iVBORw0KGgo=' }
    ])
    // An image alone is input too.
    await request('p2', 'session/prompt', { sessionId, prompt: [{ type: 'image', data: 'iVBORw0KGgo=', mimeType: 'image/png' }] })
    expect(bodies[1]?.input).toEqual([{ type: 'image_url', image_url: 'data:image/png;base64,iVBORw0KGgo=' }])
  })
})
