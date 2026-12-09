// Stands between an agent and one of the user's MCP servers for an agent that may only read (a group
// chat member, an automatic investigation): the tool list keeps only the tools the server marks
// read-only and closed-world, and a call to any other is answered here without reaching the
// server. A tool with no annotations counts as one that acts and reaches the open world. Nothing
// else is asked of the server but starting, pinging and listing: a resource or a prompt says
// nothing of what reading it does (one may be fetched from any address).

type Message = Record<string, unknown>

// JSON-RPC ids are strings or numbers; 1 and '1' are different requests.
const key = (id: unknown) => `${typeof id}:${String(id)}`

const isObject = (value: unknown): value is Message => typeof value === 'object' && value !== null && !Array.isArray(value)

// The requests passed on as they are; tools/call is passed on for a tool that stays.
const PASSED = new Set(['initialize', 'ping', 'tools/list', 'tools/call'])

// One that may reach the open world (a fetch of any URL, a web search) is left out too: an agent only
// reading, nobody watching it, could otherwise send what it read to an address of its choosing. MCP
// takes a tool that does not say as one that may, so only one marked openWorldHint: false stays.
function readOnly(tool: unknown): boolean {
  return isObject(tool) && isObject(tool.annotations) && tool.annotations.readOnlyHint === true && tool.annotations.openWorldHint === false
}

export class ReadOnlyToolFilter {
  private readonly listing = new Set<string>()
  private readonly allowed = new Set<string>()
  // A name any listing gave a tool that acts: never let through, whatever else is listed under it.
  private readonly refused = new Set<string>()

  // A message from the agent: passed on to the server, or answered straight back. A notification
  // (no id) and an answer to the server pass.
  fromAgent(message: Message): { forward: Message } | { reply: Message } {
    if (typeof message.method === 'string' && message.id !== undefined && !PASSED.has(message.method)) {
      return { reply: { jsonrpc: '2.0', id: message.id, error: { code: -32601, message: `这里只能列出和调用只读工具，不支持 ${message.method}` } } }
    }
    if (message.method === 'tools/list' && message.id !== undefined) this.listing.add(key(message.id))
    if (message.method === 'tools/call' && message.id !== undefined) {
      const name = isObject(message.params) ? message.params.name : undefined
      if (typeof name !== 'string' || !this.allowed.has(name)) {
        return { reply: { jsonrpc: '2.0', id: message.id, error: { code: -32602, message: `这里只能用只读工具，${String(name)} 不在其中` } } }
      }
    }
    return { forward: message }
  }

  // A message from the server: a tool list answering the agent loses the tools that act.
  fromServer(message: Message): Message {
    if (message.method !== undefined || message.id === undefined || !this.listing.delete(key(message.id))) return message
    const result = message.result
    if (!isObject(result) || !Array.isArray(result.tools)) return message
    const named = (tool: unknown) => isObject(tool) && typeof tool.name === 'string' ? tool.name : null
    for (const tool of result.tools) {
      const name = named(tool)
      if (name !== null && !readOnly(tool)) this.refused.add(name)
    }
    const tools = result.tools.filter((tool) => readOnly(tool) && !this.refused.has(named(tool) ?? ''))
    for (const tool of tools) this.allowed.add(named(tool) ?? '')
    for (const name of this.refused) this.allowed.delete(name)
    return { ...message, result: { ...result, tools } }
  }
}
