import type { AntumiToolGroup, McpServer as UserMcpServer } from '@antumi/protocol'
import type { AgentMcpServer, McpServer } from './agent-command'
import { mcpCommand } from './mcp-command'

// The tools every conversation has (showing a file the agent wrote, the browser), acting for this
// one conversation, whose tabs are the only ones it reaches; and the user's history, where allowed.
// off: the groups of tools the user turned off, left out of the list.
// sealed: an automatic fix's chat, whose agent reads nothing the user did not let it have: no
// history, no to-dos (the analysis may have written them), no one's pull request comments.
export function antumiChatMcpServer(home: string, conversationId: string, { history = false, todos = true, fast = false, off = [], sealed = false }: { history?: boolean; todos?: boolean; fast?: boolean; off?: readonly AntumiToolGroup[]; sealed?: boolean } = {}): McpServer {
  return mcpCommand('--home', home, '--conversation', conversationId, ...(history && !sealed ? ['--history'] : []), ...(todos && !sealed ? [] : ['--no-todos']), ...(fast ? ['--fast'] : []), ...(off.length ? ['--off', off.join(',')] : []), ...(sealed ? ['--sealed'] : []))
}

// For a conversation opened for a chat platform's asker: the tools it may read projects with, and
// none of the above.
export function antumiChannelMcpServer(home: string, conversationId: string): McpServer {
  return mcpCommand('--home', home, '--conversation', conversationId, '--tool-set', 'channel')
}

// One of the user's MCP servers as an agent is handed it. Antumi's launcher (mcp-main --run) starts a
// command with its env, and carries a server's messages where it needs headers; a server that
// needs nothing is reached at its address by the agent itself. readOnly: always through the
// launcher, which hands on only the server's read-only tools.
export function userMcpServer(home: string, server: UserMcpServer, readOnly = false, unwatched = false): AgentMcpServer {
  const { transport } = server
  if (!readOnly && !unwatched && transport.type === 'http' && transport.headerKeys.length === 0) return { name: server.name, type: 'http', url: transport.url }
  return { name: server.name, type: 'stdio', ...mcpCommand('--home', home, '--run', server.name, ...(readOnly ? ['--read-only'] : []), ...(unwatched ? ['--unwatched'] : [])) }
}
