import { RESERVED_MCP_SERVER_NAME } from '@antumi/protocol'
import { z } from 'zod'
import type { AcpDialect } from '../acp/acp-dialect'
import { OPENCODE_AUTO_AGENT, OPENCODE_BYPASS_AGENT, OPENCODE_READ_ONLY_AGENT } from './opencode-config'

const MCP_PREFIX = `${RESERVED_MCP_SERVER_NAME}_`
const ChildUpdate = z.object({ _meta: z.object({ 'opencode/child-session': z.unknown() }).optional() })
const ChildSession = z.object({ id: z.string(), parentID: z.string(), depth: z.number().int().positive(), title: z.string().default('') })
const TaskOutput = z.object({ metadata: z.object({ sessionID: z.string() }) })

// What it calls one of Antumi's tools: <server>_<tool>, so antumi_agent_list is antumi_antumi_agent_list.
export function opencodeMcpToolName(tool: string): string {
  return `${MCP_PREFIX}${tool}`
}
// Its tools whose ACP kind already names them (execute, edit, read, search, fetch).
const BUILT_IN_BY_KIND: ReadonlySet<string> = new Set(['shell', 'bash', 'edit', 'write', 'patch', 'read', 'grep', 'glob', 'webfetch'])

// OpenCode's ACP: its modes are its primary agents, and it names each tool call beside its kind.
// Models and their effort levels come in the session config, so it needs no listing of its own.
export const opencodeDialect: AcpDialect = {
  name: 'OpenCode',
  idPrefix: 'opencode',
  modes: { ask: 'build', acceptEdits: OPENCODE_AUTO_AGENT, plan: 'plan', readOnly: OPENCODE_READ_ONLY_AGENT, bypass: OPENCODE_BYPASS_AGENT },
  authMethod: 'opencode-login',
  ownMcpOnCommand: true,
  backgroundUpdates: true,
  childSession(update) {
    const marker = ChildUpdate.safeParse(update).data?._meta?.['opencode/child-session']
    if (marker === undefined) return undefined
    const child = ChildSession.safeParse(marker).data
    return child ? { id: child.id, parentId: child.parentID, depth: child.depth, title: child.title } : null
  },
  taskSessionId: (output) => TaskOutput.safeParse(output).data?.metadata.sessionID,
  toolTitle: (_, { name, title, previousTitle }) => name === 'Task' && title === 'subagent' && previousTitle !== 'subagent' ? previousTitle ?? null : null,
  // It names an MCP tool <server>_<tool>; Antumi knows its own as antumi.<tool>, as Codex and
  // Cursor name them. Its built-in tools are left to their kind; any other keeps its own name,
  // which says more than the kind `other`.
  toolName: (_rawInput, name) => {
    if (name === 'subagent') return 'Task'
    if (!name || BUILT_IN_BY_KIND.has(name)) return null
    return name.startsWith(MCP_PREFIX) ? `${RESERVED_MCP_SERVER_NAME}.${name.slice(MCP_PREFIX.length)}` : name
  }
}
