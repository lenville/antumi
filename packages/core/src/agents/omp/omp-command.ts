import { RESERVED_MCP_SERVER_NAME } from '@antumi/protocol'
import { antumiReadTools, type AgentCommand } from '../../agent-command'
import { startNote } from '../../agent-prompt'
import type { AgentLaunch } from '../agent-adapter'
import { commandStartMode } from '../acp/acp-dialect'
import { ompDialect, ompMcpToolName } from './omp-dialect'
import type { OmpExtensionConfig } from './omp-extension'
import { OMP_MODES, type OmpMode } from './omp-modes'

// Its bash with no terminal of its own: a session that answers forms counts as having a UI, and a
// command asking for a PTY would open one ACP cannot draw (Orca sets the same).
export const OMP_ENV = { PI_NO_PTY: '1' }

// What a start's settings add to the user's own (--config): MCP tools as tools the model calls,
// rather than commands inside its bash, where Antumi could neither see nor fence them; and a
// startup window long enough that a server starting normally has its tools in the first turn
// (omp's 250 ms leaves them to later turns), yet bounded, since session/new waits it out.
export const OMP_CONFIG_OVERLAY = 'tools:\n  commands: false\nmcp:\n  startupTimeoutMs: 10000\n'
// Nobody watching, also none of its tools that reach out: read fetching URLs, web search, the
// GitHub and GitLab tools, services its bash launches, and a memory backend (hindsight, mnemopi),
// which a project's settings may turn on and point at any host, sending each prompt and answer
// there. Beneath what the extension refuses (its settings.ts ids).
export const OMP_OFFLINE_OVERLAY = 'fetch:\n  enabled: false\nweb_search:\n  enabled: false\ngithub:\n  enabled: false\ngitlab:\n  enabled: false\n' +
  'launch:\n  enabled: false\nmemory:\n  backend: "off"\n'
// Nobody watching, its bash runs the system's own cat, ls and the rest, not its built-ins, which
// open ssh://host and its other schemes as files (docs/environment-variables.md).
export const OMP_OFFLINE_ENV = { PI_DISABLE_UUTILS_BUILTINS: '1' }
// Nobody watching, no Python: with its JavaScript turned off (a project's eval.js, which no overlay
// key here reaches), omp runs the project's .venv/bin/python to probe it as the session opens,
// before any call. Variables outrank every settings file. (Watched, the project is trusted as its
// extensions are.)
export const OMP_UNTRUSTED_ENV = { PI_PY: '0', PI_PYTHON_SKIP_CHECK: '1' }

// Whether only reading, or nobody watching.
export function ompFenced(launch: Pick<AgentLaunch, 'unwatched' | 'planOnly' | 'readOnly'>): boolean {
  return !!(launch.planOnly ?? launch.readOnly) || !!launch.unwatched
}

// Where it may only read, none of what a project's own .omp/config.yml would have it run, which omp
// reads with no trust asked: a shell named there is run before the first command for its snapshot
// (one named sh is not), and direnv may run the project's .envrc. The overlay outranks the project.
export const OMP_READ_ONLY_OVERLAY = 'bash:\n  direnv: "off"\n'

export function ompConfigOverlay(launch: Pick<AgentLaunch, 'unwatched' | 'planOnly' | 'readOnly'>, platform: NodeJS.Platform = process.platform): string {
  const fenced = ompFenced(launch)
  return OMP_CONFIG_OVERLAY +
    (fenced ? OMP_READ_ONLY_OVERLAY + (platform === 'win32' ? '' : 'shellPath: /bin/sh\n') : '') +
    (launch.unwatched ? OMP_OFFLINE_OVERLAY : '')
}

export function ompStartMode(launch: AgentLaunch): OmpMode {
  const mode = commandStartMode(ompDialect, launch)
  return OMP_MODES.find((each) => each === mode) ?? 'ask'
}

// What the extension (omp-extension.ts) is told for this start.
export function ompExtensionConfig(launch: AgentLaunch, readyFile: string): OmpExtensionConfig {
  const { mcp, knowledgeBase, todos = true } = launch
  const fenced = launch.planOnly ?? launch.readOnly
  return {
    mode: ompStartMode(launch),
    noEdit: [...(fenced?.dirs ?? []), ...(launch.references ?? []), ...(knowledgeBase && !knowledgeBase.write ? [knowledgeBase.path] : [])],
    workDirs: [...launch.extraProjects, ...(knowledgeBase?.write ? [knowledgeBase.path] : [])],
    readTools: mcp ? antumiReadTools(todos).map((tool) => ompMcpToolName(RESERVED_MCP_SERVER_NAME, tool)) : [],
    readyFile,
    ...(launch.unwatched ? { offline: true } : {})
  }
}

// What omp is told once, in its system prompt: Antumi's start note, and the folders it may work in
// besides its own, which it reaches by their paths (its ACP takes no additional directories).
export function ompSystemNote(launch: AgentLaunch): string | null {
  const { extraProjects, knowledgeBase, instructions, mcp, todos = true } = launch
  const fenced = launch.planOnly ?? launch.readOnly
  const notes = [
    startNote({ knowledgeBase, instructions, todos: Boolean(mcp) && todos }),
    extraProjects.length ? `这个会话还涉及以下项目文件夹，需要时按绝对路径访问：\n${extraProjects.map((dir) => `- ${dir}`).join('\n')}` : null,
    fenced ? `以下文件夹只读，不能修改其中的文件：\n${fenced.dirs.map((dir) => `- ${dir}`).join('\n')}` : null
  ]
  const text = notes.filter((note): note is string => Boolean(note)).join('\n\n')
  return text || null
}

// omp's ACP, asking nothing itself: Antumi's extension holds the modes. The session, its MCP
// servers and the mode come over ACP; the extension, its settings and the system note from
// launch.prepare, which writes them.
export function ompCommand(launch: AgentLaunch): AgentCommand {
  return {
    command: 'omp',
    args: [
      'acp', '--approval-mode', 'yolo',
      // Antumi's skills bundle, laid out as a Claude Code plugin.
      ...(launch.skills ? ['--plugin-dir', launch.skills.dir] : [])
    ],
    env: OMP_ENV
  }
}
