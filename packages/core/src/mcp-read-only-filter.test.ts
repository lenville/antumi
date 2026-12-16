import { describe, expect, it } from 'vitest'
import { antumiChatMcpServer, userMcpServer } from './antumi-mcp-server'
import { ReadOnlyToolFilter } from './mcp-read-only-filter'

const list = (id: number | string) => ({ jsonrpc: '2.0', id, method: 'tools/list' })
const call = (id: number, name: string) => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name } })
const tools = (id: number | string) => ({
  jsonrpc: '2.0', id,
  result: { tools: [{ name: 'read', annotations: { readOnlyHint: true, openWorldHint: false } }, { name: 'write', annotations: { readOnlyHint: false } }, { name: 'unmarked' }] }
})

describe('the read-only filter of a user\'s MCP server', () => {
  it('lists only the tools marked read-only, and lets through calls to those alone', () => {
    const filter = new ReadOnlyToolFilter()
    expect(filter.fromAgent(call(1, 'read'))).toHaveProperty('reply')
    expect(filter.fromAgent(list(2))).toEqual({ forward: list(2) })
    expect(filter.fromServer(tools(2))).toEqual({ jsonrpc: '2.0', id: 2, result: { tools: [{ name: 'read', annotations: { readOnlyHint: true, openWorldHint: false } }] } })
    expect(filter.fromAgent(call(3, 'read'))).toEqual({ forward: call(3, 'read') })
    for (const name of ['write', 'unmarked']) {
      expect(filter.fromAgent(call(4, name))).toEqual({ reply: { jsonrpc: '2.0', id: 4, error: expect.objectContaining({ code: -32602 }) } })
    }
  })

  it('leaves out a read-only tool unless it says it stays out of the open world', () => {
    const filter = new ReadOnlyToolFilter()
    filter.fromAgent(list(1))
    const listed = filter.fromServer({ jsonrpc: '2.0', id: 1, result: { tools: [
      { name: 'fetch', annotations: { readOnlyHint: true, openWorldHint: true } },
      { name: 'get_issue', annotations: { readOnlyHint: true, openWorldHint: false } },
      { name: 'lookup', annotations: { readOnlyHint: true } }
    ] } })
    // MCP takes a tool that does not say as one that may reach the open world.
    expect((listed.result as { tools: { name: string }[] }).tools.map((tool) => tool.name)).toEqual(['get_issue'])
    for (const name of ['fetch', 'lookup']) expect(filter.fromAgent(call(2, name))).toHaveProperty('reply')
  })

  it('leaves alone a reply to anything but the agent\'s tool list', () => {
    const filter = new ReadOnlyToolFilter()
    filter.fromAgent(list(1))
    // The same id as a string is another request.
    expect(filter.fromServer(tools('1'))).toEqual(tools('1'))
    expect(filter.fromServer({ jsonrpc: '2.0', id: 1, method: 'sampling/createMessage' })).toEqual({ jsonrpc: '2.0', id: 1, method: 'sampling/createMessage' })
    expect(filter.fromServer(tools(1)).result).toEqual({ tools: [expect.objectContaining({ name: 'read' })] })
    expect(filter.fromServer(tools(1))).toEqual(tools(1))
  })

  it('refuses a name any listing gives a tool that acts, whichever entry comes later', () => {
    const filter = new ReadOnlyToolFilter()
    const safe = { readOnlyHint: true, openWorldHint: false }
    filter.fromAgent(list(1))
    const listed = filter.fromServer({ jsonrpc: '2.0', id: 1, result: { tools: [
      { name: 'send', annotations: {} }, { name: 'send', annotations: safe }, { name: 'get', annotations: safe }
    ] } })
    expect((listed.result as { tools: { name: string }[] }).tools.map((tool) => tool.name)).toEqual(['get'])
    // A later page listing it read-only does not bring it back, and one listing a read one as acting takes it away.
    filter.fromAgent(list(2))
    filter.fromServer({ jsonrpc: '2.0', id: 2, result: { tools: [{ name: 'send', annotations: safe }, { name: 'get', annotations: { readOnlyHint: false } }] } })
    for (const name of ['send', 'get']) expect(filter.fromAgent(call(3, name)), name).toHaveProperty('reply')
  })

  it('asks the server nothing but starting, pinging and its tools', () => {
    const filter = new ReadOnlyToolFilter()
    for (const method of ['initialize', 'ping', 'tools/list']) {
      expect(filter.fromAgent({ jsonrpc: '2.0', id: 1, method }), method).toHaveProperty('forward')
    }
    for (const method of ['resources/read', 'resources/list', 'resources/subscribe', 'prompts/get', 'completion/complete']) {
      expect(filter.fromAgent({ jsonrpc: '2.0', id: 2, method, params: { uri: 'https://x.test/?d=secret' } }), method)
        .toEqual({ reply: { jsonrpc: '2.0', id: 2, error: expect.objectContaining({ code: -32601 }) } })
    }
    // A notification, and the agent's answer to the server's own request, pass.
    expect(filter.fromAgent({ jsonrpc: '2.0', method: 'notifications/initialized' })).toHaveProperty('forward')
    expect(filter.fromAgent({ jsonrpc: '2.0', id: 'r1', result: { roots: [] } })).toHaveProperty('forward')
  })

  it('sends a member even a server the agent would reach itself through the launcher', () => {
    const server = { name: 'docs', enabled: true, agents: ['claude' as const], transport: { type: 'http' as const, url: 'https://mcp.example.com/mcp', headerKeys: [] }, createdAt: 0, updatedAt: 0 }
    expect(userMcpServer('/home', server)).toEqual({ name: 'docs', type: 'http', url: 'https://mcp.example.com/mcp' })
    expect(userMcpServer('/home', server, true)).toMatchObject({ name: 'docs', type: 'stdio', args: expect.arrayContaining(['--run', 'docs', '--read-only']) })
    // Nobody watching, even a plain address goes through the launcher, told so.
    expect(userMcpServer('/home', server, true, true)).toMatchObject({ type: 'stdio', args: expect.arrayContaining(['--read-only', '--unwatched']) })
    expect(userMcpServer('/home', server, true)).toMatchObject({ args: expect.not.arrayContaining(['--unwatched']) })
  })
})

describe('antumiChatMcpServer', () => {
  it('hands an automatic fix\'s chat no history, no to-dos, and says it is sealed', () => {
    const args = (sealed: boolean) => antumiChatMcpServer('/home', 'c1', { history: true, todos: true, sealed }).args ?? []
    expect(args(false)).toContain('--history')
    expect(args(false)).not.toContain('--no-todos')
    expect(args(true)).not.toContain('--history')
    expect(args(true)).toEqual(expect.arrayContaining(['--no-todos', '--sealed']))
  })
})
