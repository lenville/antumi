import { RESERVED_MCP_SERVER_NAME, isCommandTool, isPlanApproval, mcpToolParts, type ChatItem, type UnattendedMode } from '@antumi/protocol'
import type { ChatAnswer } from './chat-driver'
import { antumiReadTools } from './agent-command'
import { readOnlyCommandHere, readsHere } from './command-rules'

export const UNATTENDED_DENIAL = '这是无人值守运行，当前模式不允许这一步，已自动拒绝。换一种在项目内完成的做法；做不到就跳过，并在最后的总结里写清楚需要我做什么。'
export const READ_ONLY_PLAN_DENIAL = '这是只读的自动分析，不会执行计划，已自动拒绝。把结论和方案写进最后的报告，后续执行由 Antumi 另行安排。'
export const READ_ONLY_DENIAL = '这条自动分析会话只会放行能确认只读的操作：常见的读取、搜索命令和白名单里的选项。管道和组合命令的每一段都要通过检查。这次无法确认这一步只读，已自动拒绝。请改用读取、搜索文件的工具，或换成更简单的命令。'
// Tools that only read, by the names the agents give them (Claude's, and ACP's kinds). Fetching and
// web search are left out: a run nobody watches reads issue text anyone may write, and a fetch that
// carries what it read (`https://x/?d=<a key file>`) sends it off the machine with no one asked.
const READ_TOOLS = new Set(['Read', 'Glob', 'Grep', 'LS', 'read', 'search', 'think'])

// What a run nobody watches lets through when it may read: a tool that only reads, a command that
// changes nothing (judged by its full text: an approval's title holds only its first line) where
// the agent works, the tools of the user's MCP servers that were started to show only their
// read-only ones (mcpReadOnly, by server: the agent may load others of its own, and a tool's name
// says nothing of what it does: mcp__slack__send_message), and Antumi's own that ask the user
// nothing anywhere (a planning Claude still asks for them). Antumi's that act on a browser page or a
// terminal are not among them.
function onlyReads(item: Extract<ChatItem, { kind: 'approval' }>, command: string | null, mcpReadOnly: ReadonlySet<string>, input: unknown): boolean {
  if (isCommandTool(item.tool)) return command !== null && item.cwd == null && readOnlyCommandHere(command)
  // A read of a share or an address would carry out what the run read (readsHere): judged by what
  // the call was given, or where the agent gives nothing, by what its approval names.
  if (READ_TOOLS.has(item.tool)) return input !== null ? readsHere(input) : namedPlaces(item).every((place) => readsHere({ path: place }))
  const mcp = mcpToolParts(item.tool, null)
  if (!mcp) return false
  if (mcp.server === RESERVED_MCP_SERVER_NAME) return antumiReadTools(true, true).includes(mcp.name)
  return [...mcpReadOnly].some((server) => item.tool.startsWith(`mcp__${mcpServerKey(server)}__`))
}

// What an approval's own words name that may be a place off the machine: words that start as a
// share does (//, \\) or carry an address's scheme.
function namedPlaces(item: Extract<ChatItem, { kind: 'approval' }>): string[] {
  return `${item.title} ${item.detail ?? ''}`.split(/[\s()"'`,;<>[\]]+/).map((word) => word.replace(/^[@:]+/, ''))
    .filter((word) => /^[\\/]{2}\S|^[A-Za-z][A-Za-z0-9+.-]+:[\\/]/.test(word))
}

// A server's name as the agents put it in their tools' (Claude Code: anything but letters, digits,
// _ and - as _), never one of a claude.ai connector's (mcp__claude_ai_<name>__).
function mcpServerKey(name: string): string {
  const key = name.replace(/[^A-Za-z0-9_-]/g, '_')
  return key.startsWith('claude_ai_') ? '\0' : key
}
// How long a question waits for the user, notified as any question is, before it is answered for them.
export const UNATTENDED_QUESTION_WAIT_MS = 10 * 60_000
export const UNATTENDED_QUESTION = '这是无人值守运行，等了 10 分钟没有人回答这个问题。按最合理的假设继续，并在最后的总结里写明你做了哪些假设。'

// What Antumi answers for the user in a run nobody watches, so the run never waits on them for
// long: a question goes unanswered (once it has waited, see ConversationService), with word to
// assume and go on; a plan is approved, as a scheduled run
// approves the one it finds; anything else is allowed where the run allows everything, and denied
// otherwise, with word to work around it. Null for what needs no answer: one already answered,
// and a question asked in passing, which does not hold the agent up.
// reads: 'allow' lets what only reads through whatever the mode; 'only' also refuses a plan, as
// carrying it out would leave a run that only reads. command: an approved command's full text.
// mcpReadOnly: the user's MCP servers that were started showing the agent only their read-only tools.
// input: the asked call's arguments, as the agent gave them.
export function unattendedAnswer(item: ChatItem, mode: UnattendedMode | undefined, reads?: 'allow' | 'only', command: string | null = null, mcpReadOnly: ReadonlySet<string> = new Set(), input: unknown = null): ChatAnswer | null {
  if (item.kind === 'question') return item.resolution === null && !item.async ? { decision: 'deny', message: UNATTENDED_QUESTION } : null
  if (item.kind !== 'approval' || item.resolution !== null || mode === undefined) return null
  if (isPlanApproval(item)) return reads === 'only' ? refusal(item, READ_ONLY_PLAN_DENIAL) : { decision: 'allowForSession' }
  // Yes this once: a yes for the session can outlast the run (OpenCode keeps "always" for the
  // project), and every later ask is answered here anyway.
  if (mode === 'bypass' || (reads && onlyReads(item, command, mcpReadOnly, input))) {
    const choice = item.choices?.find((each) => each.decision === 'allow')
    return { decision: 'allow', ...(choice ? { choice: choice.id } : {}) }
  }
  return refusal(item, reads ? READ_ONLY_DENIAL : UNATTENDED_DENIAL)
}

// A plain no, rather than one that also rules the tool out for the rest of the session.
function refusal(item: Extract<ChatItem, { kind: 'approval' }>, message: string): ChatAnswer {
  const choice = item.choices?.find((each) => each.decision === 'deny' && each.grants.length === 0) ?? item.choices?.find((each) => each.decision === 'deny')
  return { decision: 'deny', message, ...(choice ? { choice: choice.id } : {}) }
}

export const OPEN_CHANNEL_QUESTION = '提问人在聊天平台上，看不到这个提问。把要问的写进回复里，由提问人在下一条消息里回答；能按合理假设继续的就继续，并在回复里说明假设。'

// What Antumi answers for an agent opened for a chat platform's asker, nobody watching it: a
// question that holds it up, with word to ask in its reply instead. Null for anything else.
export function openChannelAnswer(item: ChatItem): ChatAnswer | null {
  return item.kind === 'question' && item.resolution === null && !item.async ? { decision: 'deny', message: OPEN_CHANNEL_QUESTION } : null
}

export const CHANNEL_DENIAL ='这一步不允许：你在聊天平台上回答别人的提问，只能用给出的工具读取项目。用已有的工具继续；做不到就直接说明查不到什么。'

// What Antumi answers for an agent locked down for a chat platform's asker: no, to everything, at
// once. Nobody there may grant it, and the user is not asked on a stranger's behalf; a question
// gets the same answer, so the agent says what it could not settle rather than wait.
export function channelAnswer(item: ChatItem): ChatAnswer | null {
  if ((item.kind !== 'approval' && item.kind !== 'question') || item.resolution !== null) return null
  if (item.kind === 'question') return { decision: 'deny', message: CHANNEL_DENIAL }
  return refusal(item, CHANNEL_DENIAL)
}
