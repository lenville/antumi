import { agentDescriptor, RESERVED_MCP_SERVER_NAME } from '@antumi/protocol'
import { antumiReadTools, type AgentCommand } from '../../agent-command'
import { startNote } from '../../agent-prompt'
import type { AgentLaunch } from '../agent-adapter'
import { claudeLaunchModelId, claudeModelId, claudeProviderEnv } from './claude-provider'
import { CLAUDE_MODE_NAMES } from './claude-stream'

// Claude splits these lists on commas, so a path with one in it is left out rather than garbled.
const usable = (paths: readonly string[]) => paths.filter((file) => !file.includes(','))

// An absolute path as Claude's permission rules match it, or null. Claude normalises a Windows path
// to POSIX form first (C:\Users becomes /c/Users); a network path it never pre-approves anyway.
export function claudeRulePath(file: string): string | null {
  if (file.startsWith('/')) return file
  const drive = /^([A-Za-z]):[\\/]/.exec(file)
  return drive ? `/${drive[1]?.toLowerCase()}/${file.slice(3).replaceAll('\\', '/')}` : null
}

// `//` starts an absolute path in Claude's permission rules.
const rulePaths = (paths: readonly string[]) => usable(paths).flatMap((each) => claudeRulePath(each) ?? [])

// Claude may read exactly these files without asking; nothing else in the attachment folder.
export function claudeReadRules(files: readonly string[]): string[] {
  return rulePaths(files).map((file) => `Read(/${file})`)
}

// Claude may edit nothing under these folders, whatever mode it is switched to. Its plan drafts go
// to ~/.claude/plans instead, so plan mode still works; an Edit rule covers every editing tool.
export function claudeEditDenials(dirs: readonly string[]): string[] {
  return rulePaths(dirs).map((dir) => `Edit(/${dir.replace(/\/$/, '')}/**)`)
}

// Read-only git lets the agent look at a dependency's branch without a prompt.
export const GIT_READ_TOOLS = ['Bash(git log:*)', 'Bash(git diff:*)', 'Bash(git show:*)']
// A read-only worker reads wherever it needs to without asking, as Codex's read-only sandbox does: in
// its own folders its edits are denied, elsewhere they still ask, and so do commands that may write.
export const READ_ANYWHERE_TOOLS = ['Read', 'Glob', 'Grep']
// Nobody watching, Claude's own tools are these alone, named rather than the rest denied: tools it
// adds run unasked as they come (SendMessage and ListAgents put a turn into another Claude session on
// this machine, EnterWorktree writes a worktree, CronCreate starts turns for days). MCP tools,
// Antumi's among them, are not of this set.
export const CLAUDE_UNWATCHED_TOOLS = ['Read', 'Glob', 'Grep', 'Bash', 'TodoWrite', 'ExitPlanMode']
// Commands Claude runs unasked as only reading (its own list, wider than Antumi's) that reach the
// network: they connect to the remote a repository names.
export const CLAUDE_UNWATCHED_DENIALS = ['Bash(git ls-remote:*)', 'Bash(git remote show:*)']

// Auto memory off (AgentLaunch.nativeMemory), as flag settings, which neither the user's nor a
// project's settings.json outranks. Both keys, and the variable here rather than in the process
// environment: an `env` block in either file overrides the process's, and a 0 there turns memory
// back on over autoMemoryEnabled alone (checked on 2.1.310). The only --settings on the command
// line: a second one replaces the first.
export const NO_AUTO_MEMORY_SETTINGS = { autoMemoryEnabled: false, env: { CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1' } }
const NO_AUTO_MEMORY: readonly string[] = ['--settings', JSON.stringify(NO_AUTO_MEMORY_SETTINGS)]

// Locked down: no tool of Claude's own (--tools ""), no settings, MCP, skills or plugins of the
// user's, only Antumi's server and the tools named on it. --restricted keeps the file tools out
// should a later CLI add one, and refuses bypass. Nothing of the launch that names a folder or a
// file is passed on. --restricted alone already starts without auto memory; --setting-sources ""
// does not, so the switch is passed all the same.
function lockedCommand(launch: AgentLaunch, lockdown: NonNullable<AgentLaunch['lockdown']>): AgentCommand {
  const { providerSessionId, resume, preferred = {}, mcp, provider } = launch
  const providerDefault = provider?.models.find((model) => model.id === provider.defaultModel)
  const model = provider && preferred.model
    ? claudeLaunchModelId(preferred.model)
    : preferred.model ?? (providerDefault ? claudeModelId(providerDefault) : undefined)
  const env = provider ? claudeProviderEnv(provider) : launch.account?.env
  const servers = mcp ? { [RESERVED_MCP_SERVER_NAME]: { type: 'stdio', command: mcp.command, args: mcp.args, ...(mcp.env ? { env: mcp.env } : {}) } } : {}
  return { command: 'claude', ...(env ? { env } : {}), args: [
    '-p', '--verbose', '--output-format', 'stream-json', '--input-format', 'stream-json',
    '--include-partial-messages', '--permission-prompt-tool', 'stdio',
    '--permission-mode', 'default',
    '--restricted', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--disable-slash-commands', '--no-chrome',
    ...(launch.nativeMemory === 'off' ? NO_AUTO_MEMORY : []),
    ...(model ? ['--model', model] : []),
    ...(preferred.effort ? ['--effort', preferred.effort] : []),
    ...(resume && providerSessionId ? ['--resume', providerSessionId] : providerSessionId ? ['--session-id', providerSessionId] : []),
    ...(launch.instructions ? ['--system-prompt', launch.instructions] : []),
    '--allowedTools', lockdown.tools.map((tool) => `mcp__${RESERVED_MCP_SERVER_NAME}__${tool}`).join(','),
    '--mcp-config', JSON.stringify({ mcpServers: servers })
  ] }
}

// Claude Code in print mode, speaking stream-json both ways.
export function claudeCommand(launch: AgentLaunch): AgentCommand {
  if (launch.lockdown) return lockedCommand(launch, launch.lockdown)
  const { providerSessionId, resume, handoffPath, extraProjects, preferred = {}, planOnly, readOnly, readable = [], references = [], mcp, userMcp = [], forkAt, userBrowser, knowledgeBase, skills, todos = true, stepProgress = true, provider, unwatched } = launch
  const hasStepProgress = Boolean(mcp) && Boolean(agentDescriptor('claude').mcpStepChecklist) && stepProgress
  // Folders it may read but never edit: a plan-only stage's, or a read-only worker's.
  const fenced = planOnly ?? readOnly
  const allowBypass = (launch.allowBypass ?? false) && !fenced
  // A remembered bypass needs the user's say-so for this start too. Asking is passed too, so a
  // default mode in Claude Code's own settings cannot override it, as default: older versions
  // reject manual, newer ones take both.
  // Nobody watching, never auto: its classifier, not Antumi, would let commands through.
  const chosen = preferred.permissionMode && (preferred.permissionMode !== 'bypass' || allowBypass) && !(unwatched && preferred.permissionMode === 'auto') ? preferred.permissionMode : undefined
  // Nobody watching, always one named: with none, Claude starts in auto where it may.
  const allowed = planOnly ? 'plan' : chosen ?? (unwatched ? 'ask' : undefined)
  const wanted = allowed ? CLAUDE_MODE_NAMES[allowed] : undefined
  const reads = [
    ...(handoffPath ? claudeReadRules([handoffPath]) : []),
    ...claudeReadRules(readable),
    // Planning around what dependencies left on their branches means reading git history. Not with
    // nobody watching: there core's own list judges each git command (readOnlyCommand), not Claude's.
    ...(fenced && !unwatched ? GIT_READ_TOOLS : []),
    ...(readOnly ? READ_ANYWHERE_TOOLS : []),
    // The vault it may not write is readable without asking, and without being a working
    // folder: as one, Claude would load the vault's own skills too.
    ...(knowledgeBase && !knowledgeBase.write ? claudeReadRules([`${knowledgeBase.path}/**`]) : []),
    // Reference projects likewise: read without asking, never a working folder.
    ...claudeReadRules(references.map((dir) => `${dir}/**`)),
    // Antumi's tools that only read ask nothing. The rest Claude asks about, and core answers for
    // the user (antumiToolAnswer) but for a terminal command, a pull request and a skill install,
    // left to the mode the user set. (Codex asks nothing for Antumi's MCP tools, so for it the site
    // gate in core is the only check.)
    ...(mcp ? antumiReadTools(todos, hasStepProgress).map((tool) => `mcp__${RESERVED_MCP_SERVER_NAME}__${tool}`) : [])
  ]
  const denials = [...claudeEditDenials([...(fenced?.dirs ?? []), ...references]), ...(unwatched ? CLAUDE_UNWATCHED_DENIALS : [])]
  const note = startNote({ knowledgeBase, instructions: launch.instructions, stepProgress: hasStepProgress, todos: Boolean(mcp) && todos })
  const servers = {
    ...(mcp ? { [RESERVED_MCP_SERVER_NAME]: { type: 'stdio', command: mcp.command, args: mcp.args, ...(mcp.env ? { env: mcp.env } : {}) } } : {}),
    ...Object.fromEntries(userMcp.map((server) => [server.name, server.type === 'stdio' ? { type: 'stdio', command: server.command, args: server.args, ...(server.env ? { env: server.env } : {}) } : { type: 'http', url: server.url }]))
  }
  // On a provider its default is named outright: Claude Code's own would be one of Anthropic's.
  const providerDefault = provider?.models.find((model) => model.id === provider.defaultModel)
  const model = provider && preferred.model
    ? claudeLaunchModelId(preferred.model)
    : preferred.model ?? (providerDefault ? claudeModelId(providerDefault) : undefined)
  // A provider is reached with a key, not an account: it takes the place of one. Checkpoints of
  // the files it edits let an edited message put them back (rewind_files).
  const localWindow = provider || launch.account ? undefined : launch.claudeAutoCompactWindow
  const env = {
    ...(provider ? claudeProviderEnv(provider) : launch.account?.env),
    ...(localWindow === undefined ? {} : { CLAUDE_CODE_AUTO_COMPACT_WINDOW: String(localWindow) }),
    CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING: 'true',
    // The account's claude.ai connectors, which --strict-mcp-config leaves out only where this says.
    ...(unwatched ? { ENABLE_CLAUDEAI_MCP_SERVERS: 'false' } : {})
  }
  return { command: 'claude', env, args: [
    '-p', '--verbose', '--output-format', 'stream-json', '--input-format', 'stream-json',
    '--include-partial-messages', '--permission-prompt-tool', 'stdio',
    // Makes bypass a mode the user can switch to, without starting in it.
    ...(allowBypass ? ['--allow-dangerously-skip-permissions'] : []),
    ...(wanted ? ['--permission-mode', wanted] : []),
    // Nobody watching: no settings file, the project's or the user's. Claude -p asks no one before
    // it takes a project's .claude/settings.json, whose hooks run on their own at start, and allow
    // rules, a project's or the user's, let commands through before Antumi is asked. What of the
    // user's it keeps, no hook at all among it, comes as a file (prepareClaudeUnwatched). No
    // skills either: one's allowed-tools lets its commands through as well.
    ...(unwatched ? ['--setting-sources', '', '--disable-slash-commands', '--tools', CLAUDE_UNWATCHED_TOOLS.join(',')] : launch.nativeMemory === 'off' ? NO_AUTO_MEMORY : []),
    ...(model ? ['--model', model] : []),
    ...(preferred.effort ? ['--effort', preferred.effort] : []),
    ...(resume && providerSessionId ? ['--resume', providerSessionId, ...(forkAt ? ['--resume-session-at', forkAt, '--fork-session'] : [])] : providerSessionId ? ['--session-id', providerSessionId] : []),
    ...extraProjects.flatMap((project) => ['--add-dir', project]),
    // A vault it may write is a working folder, edits in it going by the mode as a project's do.
    ...(knowledgeBase?.write ? ['--add-dir', knowledgeBase.path] : []),
    ...(note ? ['--append-system-prompt', note] : []),
    // Antumi's skills as a plugin: read, not a working folder.
    ...(skills ? ['--plugin-dir', skills.dir] : []),
    ...(denials.length ? ['--disallowedTools', denials.join(',')] : []),
    ...(reads.length ? ['--allowedTools', reads.join(',')] : []),
    // Beside the user's own MCP configuration, which Claude still loads: not --strict-mcp-config,
    // but where it may have only these.
    ...(Object.keys(servers).length ? ['--mcp-config', JSON.stringify({ mcpServers: servers })] : []),
    ...(unwatched ? ['--strict-mcp-config'] : []),
    // Claude in Chrome, either way, so Antumi's setting wins over Claude Code's own default.
    ...(userBrowser === undefined ? [] : [userBrowser ? '--chrome' : '--no-chrome'])
  ] }
}
