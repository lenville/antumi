import { READ_ONLY_COMMAND_SOURCE } from '@antumi/protocol'

// What a shell command may be remembered by: the words a later command must start with to go
// through without asking. Short enough to be worth keeping (git add, not git add -A src/a.ts),
// never for what could do anything (rm, sudo, an interpreter given a script inline, a command
// substitution) or write a file (a redirection). Each part of a compound command counts; null
// when any part may not be remembered.

// Tools whose first argument says what they do, so the rule keeps it: git log, not git.
const SUBCOMMAND_TOOLS = new Set([
  'git', 'npm', 'pnpm', 'yarn', 'bun', 'npx', 'pnpx', 'bunx', 'cargo', 'go', 'docker', 'kubectl', 'gh',
  'brew', 'pip', 'pip3', 'uv', 'poetry', 'make', 'mvn', 'gradle', './gradlew', 'dotnet', 'swift', 'deno',
  'terraform', 'helm', 'composer', 'bundle', 'rails', 'rake', 'mix', 'flutter', 'dart', 'xcrun'
])
// Of those, ones that run a project's scripts by name: npm run dev, not every npm run.
const SCRIPT_RUNNERS: Record<string, ReadonlySet<string>> = {
  npm: new Set(['run', 'run-script', 'exec']),
  pnpm: new Set(['run', 'exec', 'dlx']),
  yarn: new Set(['run', 'exec', 'dlx']),
  bun: new Set(['run', 'x'])
}
// What may do anything, or anything to the machine: asked about every time.
const NEVER = new Set([
  'rm', 'rmdir', 'sudo', 'su', 'doas', 'chmod', 'chown', 'chgrp', 'dd', 'mkfs', 'diskutil', 'shred',
  'curl', 'wget', 'ssh', 'scp', 'sftp', 'rsync', 'nc', 'ncat', 'telnet',
  'kill', 'killall', 'pkill', 'launchctl', 'shutdown', 'reboot', 'halt',
  'eval', 'exec', 'source', '.', 'xargs', 'env', 'nohup', 'time', 'watch', 'osascript', 'open',
  'sh', 'bash', 'zsh', 'fish', 'dash', 'ksh', 'csh', 'tcsh', 'pwsh', 'powershell', 'cmd',
  'crontab', 'security', 'defaults'
])
// Subcommands that rewrite history, publish, or tear down: asked about every time.
const NEVER_SUBCOMMANDS: Record<string, ReadonlySet<string>> = {
  git: new Set(['push', 'reset', 'clean', 'rebase', 'filter-branch', 'filter-repo', 'update-ref', 'reflog', 'gc', 'prune']),
  npm: new Set(['publish', 'unpublish', 'deprecate', 'adduser', 'login', 'token']),
  pnpm: new Set(['publish']),
  yarn: new Set(['publish', 'npm']),
  cargo: new Set(['publish', 'yank', 'login']),
  docker: new Set(['rm', 'rmi', 'system', 'volume', 'network', 'prune', 'push', 'login']),
  kubectl: new Set(['delete', 'apply', 'replace', 'patch', 'edit', 'drain', 'scale', 'exec']),
  terraform: new Set(['apply', 'destroy', 'import', 'state']),
  helm: new Set(['install', 'upgrade', 'uninstall', 'delete', 'rollback']),
  gh: new Set(['repo', 'release', 'secret', 'api', 'auth', 'workflow']),
  brew: new Set(['uninstall', 'remove', 'rm', 'cleanup'])
}
// Interpreters, and the flags that hand them a script inline: node -e '…' remembered would let
// any script through.
const INLINE_CODE: Record<string, ReadonlySet<string>> = {
  node: new Set(['-e', '--eval', '-p', '--print']),
  python: new Set(['-c']),
  python3: new Set(['-c']),
  ruby: new Set(['-e']),
  perl: new Set(['-e', '-E']),
  php: new Set(['-r']),
  deno: new Set(['eval']),
  bun: new Set(['-e', '--eval'])
}
const OPERATORS = new Set(['&&', '||', ';', '|', '&', '\n'])

type Token = { word: string; operator: boolean }

// Shell words and the operators between them; null for what cannot be read as plain words
// (a command or process substitution, an unclosed quote).
function tokens(command: string): Token[] | null {
  const out: Token[] = []
  let word = ''
  let inWord = false
  const end = () => {
    if (inWord) out.push({ word, operator: false })
    word = ''
    inWord = false
  }
  for (let at = 0; at < command.length; at++) {
    const char = command.charAt(at)
    const next = command.charAt(at + 1)
    if (char === "'") {
      const close = command.indexOf("'", at + 1)
      if (close < 0) return null
      word += command.slice(at + 1, close)
      inWord = true
      at = close
    } else if (char === '"') {
      let at2 = at + 1
      for (; at2 < command.length && command[at2] !== '"'; at2++) {
        if (command[at2] === '\\') at2++
        else if (command[at2] === '$' && command[at2 + 1] === '(') return null
        else if (command[at2] === '`') return null
      }
      if (at2 >= command.length) return null
      word += command.slice(at + 1, at2).replace(/\\(.)/g, '$1')
      inWord = true
      at = at2
    } else if (char === '\\') {
      word += next
      inWord = true
      at++
    } else if (char === '`' || (char === '$' && next === '(') || ((char === '<' || char === '>') && next === '(')) {
      return null
    } else if (char === ' ' || char === '\t') {
      end()
    } else if (char === '&' && inWord && word.endsWith('>')) {
      // 2>&1: a redirection to another stream, not a command sent to the background.
      word += char
    } else if ((char === '&' || char === '|') && next === char) {
      end()
      out.push({ word: char + char, operator: true })
      at++
    } else if (OPERATORS.has(char)) {
      end()
      out.push({ word: char, operator: true })
    } else {
      word += char
      inWord = true
    }
  }
  end()
  return out
}

// One simple command's prefix: its words up to what it does, or null when it may not be kept.
function prefixOf(words: readonly string[]): string[] | null {
  // FOO=bar before the command sets its environment; the command is what follows.
  const first = words.findIndex((word) => !/^[A-Za-z_][A-Za-z0-9_]*=/.test(word))
  const [tool, ...args] = first < 0 ? [] : words.slice(first)
  if (!tool) return null
  // Output written to a file is a write, whatever the command; to /dev/null or another stream it is not.
  for (const [index, arg] of args.entries()) {
    if (!/^\d?>>?/.test(arg) && arg !== '&>') continue
    const target = /^\d?>>?(.+)$/.exec(arg)?.[1] ?? args[index + 1] ?? ''
    if (!/^(&\d|\/dev\/null)$/.test(target)) return null
  }
  const base = tool.replace(/^.*[\\/]/, '').replace(/\.exe$/i, '').toLowerCase()
  if (NEVER.has(base)) return null
  const inline = INLINE_CODE[base]
  if (inline && args.some((arg) => inline.has(arg))) return null
  if (!SUBCOMMAND_TOOLS.has(tool) && !SUBCOMMAND_TOOLS.has(base)) return [tool]
  const sub = args[0]
  if (!sub) return [tool]
  if (NEVER_SUBCOMMANDS[base]?.has(sub)) return null
  // A flag first (git -c k=v push, npm --prefix dir publish): kept, it would let any subcommand
  // after it through, so it is asked about each time.
  if (sub.startsWith('-')) return null
  const script = SCRIPT_RUNNERS[base]?.has(sub) ? args[1] : undefined
  return script && !script.startsWith('-') ? [tool, sub, script] : [tool, sub]
}

// Every distinct prefix the command's parts start with, in order, or null when one may not be kept.
export function commandPrefixes(command: string): string[][] | null {
  const read = tokens(command.trim())
  if (!read || read.length === 0) return null
  const parts: string[][] = []
  let part: string[] = []
  for (const token of read) {
    if (!token.operator) {
      part.push(token.word)
      continue
    }
    parts.push(part)
    part = []
  }
  parts.push(part)
  const prefixes: string[][] = []
  for (const words of parts) {
    if (words.length === 0) continue
    const prefix = prefixOf(words)
    if (!prefix) return null
    if (!prefixes.some((known) => known.join(' ') === prefix.join(' '))) prefixes.push(prefix)
  }
  return prefixes.length ? prefixes : null
}

const POSIX_SHELL = /(?:^|[\\/])(?:bash|zsh|sh)(?:\.exe)?$/i
// Read with POSIX quoting, an unquoted C:\x\cmd.exe loses its backslashes; the name still ends it.
const POWERSHELL = /(?:^|[^a-z])(?:pwsh|powershell)(?:\.exe)?$/i
const CMD = /(?:^|[^a-z])cmd(?:\.exe)?$/i

// The script inside a shell wrapper (`/bin/zsh -lc <script>`, `powershell.exe -Command <script>`,
// `cmd.exe /c <script>`), or null when the argv is not one of those wrappers.
// platform, where given: PowerShell's and cmd's wrappers only where they quote as they do there (a
// pwsh on macOS reads its script by PowerShell's rules, which the POSIX ones Antumi checks are not).
export function wrappedShellScript(words: readonly string[], platform?: NodeJS.Platform): string | null {
  if (words.length < 3) return null
  const [shell = '', ...rest] = words
  const script = rest.at(-1)
  if (!script) return null
  // Read as each shell reads them: bash's -C is noclobber, and `bash -C pwd` runs ./pwd as a script.
  const given = rest.slice(0, -1)
  const flags = given.map((flag) => flag.toLowerCase())
  const last = flags.at(-1)
  const wrapped = POSIX_SHELL.test(shell)
    ? (given.length === 1 && (given[0] === '-lc' || given[0] === '-c')) || (given.length === 2 && given[0] === '-l' && given[1] === '-c')
    : platform !== undefined && platform !== 'win32' ? false
    : POWERSHELL.test(shell) ? (last === '-command' || last === '-c') && flags.slice(0, -1).every((flag) => /^-(?:nologo|noprofile|noninteractive)$/.test(flag))
      : CMD.test(shell) ? last === '/c' && flags.every((flag) => /^\/[dsc]$/.test(flag))
        : false
  return wrapped ? script : null
}

// What only reads, run with nobody there to ask (an automatic investigation): judged by the same
// whitelist Pi and omp load (agents/read-only-command.ts), evaluated here from its source.
const readOnlyCheck = new Function(`${READ_ONLY_COMMAND_SOURCE}\nreturn readOnlyCommand`)() as (command: string) => boolean

const readsHereCheck = new Function(`${READ_ONLY_COMMAND_SOURCE}\nreturn readsHere`)() as (input: unknown) => boolean

// Whether a read's arguments name no place off this machine: no network share, no address.
export function readsHere(input: unknown): boolean {
  return readsHereCheck(input)
}

// Whether every part of the command only reads; false for what cannot be read as plain words.
export function readOnlyCommand(command: string): boolean {
  return readOnlyCheck(command)
}

// A PATH with only its absolute folders: an empty or relative entry (., node_modules/.bin) is looked
// in from wherever a command runs, so a project's own git or rg would run for the real one.
export function absolutePathEntries(value: string): string {
  return value.split(':').filter((entry) => entry.startsWith('/')).join(':')
}

// Whether a PATH looks anything up from where a command runs: an empty or relative entry, or on
// Windows one with no drive or share. The user's shell config is where core's PATH comes from, and
// an agent that runs its commands in a shell set up from that config (Claude Code's snapshot,
// Codex's login shell) has such an entry back whatever PATH it was started with.
export function relativePathEntries(value: string, platform: NodeJS.Platform = process.platform): boolean {
  if (platform !== 'win32') return value.split(':').some((entry) => !entry.startsWith('/'))
  // An empty entry between two: Git Bash reads it as the folder a command runs in.
  const parts = value.split(';')
  return parts.some((entry, index) => entry === '' ? index > 0 && index < parts.length - 1 : !/^(?:[A-Za-z]:[\\/]|\\\\)/.test(entry))
}
// Core's PATH as the user's shell config gives it looks a program up in the project: as it is, or
// as the desktop found it before cleaning it (ANTUMI_SHELL_PATH_RELATIVE: an empty entry, one made
// from $PWD), which an agent setting its shell up from that config has back.
export function shellPathRelative(env: NodeJS.ProcessEnv = process.env, platform: NodeJS.Platform = process.platform): boolean {
  // 'unknown': the shell gave no PATH in time, so nothing says it has no such entry.
  if (env.ANTUMI_SHELL_PATH_RELATIVE === '1' || env.ANTUMI_SHELL_PATH_RELATIVE === 'unknown') return true
  const path = platform === 'win32' ? env.Path ?? env.PATH : env.PATH
  return !!path && relativePathEntries(path, platform)
}
// A command that only reads, run unasked by core's word: never where core's PATH, as the user's shell
// config gives it, would look a program up in the project.
export function readOnlyCommandHere(command: string, env: NodeJS.ProcessEnv = process.env): boolean {
  return !shellPathRelative(env) && readOnlyCommand(command)
}
export const RELATIVE_PATH_MESSAGE = '你的 PATH 里有相对目录（如 . 或 node_modules/.bin），或者跟着当前目录变的目录（如 $PWD/bin、$(git rev-parse --show-toplevel)/bin），项目里同名的程序会顶替 git、rg 等命令运行，所以不能自动放行只读命令。请从 shell 配置的 PATH 里去掉这类目录后重启 Antumi。如果你的 shell 启动很慢，Antumi 可能没读到 PATH，也会这样提示'

// What an agent whose commands may run unasked because they only read starts with, so that git and
// the shell do no more than the command says: git takes no bare repository but one named outright
// (a project can check one in as a folder, and its config runs programs: diff.external, core.pager),
// takes no lock and writes no index (git status refreshes it), and on Windows cmd looks a program up
// on the PATH only, not first in the folder it runs in (a project's git.bat). Added to any config
// the environment already gives git, not in place of it.
export function readOnlyAgentEnv(inherited: NodeJS.ProcessEnv, platform: NodeJS.Platform = process.platform): Record<string, string> {
  const given = /^\d+$/.test(inherited.GIT_CONFIG_COUNT ?? '') ? Number(inherited.GIT_CONFIG_COUNT) : 0
  return {
    GIT_CONFIG_COUNT: String(given + 1),
    [`GIT_CONFIG_KEY_${given}`]: 'safe.bareRepository',
    [`GIT_CONFIG_VALUE_${given}`]: 'explicit',
    GIT_OPTIONAL_LOCKS: '0',
    // No pager waiting on a key in a terminal nobody is at: git log, gh pr diff print and end.
    GIT_PAGER: 'cat', PAGER: 'cat', GH_PAGER: 'cat',
    // Nor a prompt for a password or a choice: git and gh fail instead of waiting.
    GIT_TERMINAL_PROMPT: '0', GH_PROMPT_DISABLED: '1',
    ...(platform === 'win32' ? { NoDefaultCurrentDirectoryInExePath: '1' } : {})
  }
}
