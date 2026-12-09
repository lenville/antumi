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
export function wrappedShellScript(words: readonly string[]): string | null {
  if (words.length < 3) return null
  const [shell = '', ...rest] = words
  const script = rest.at(-1)
  if (!script) return null
  const flags = rest.slice(0, -1).map((flag) => flag.toLowerCase())
  const last = flags.at(-1)
  const wrapped = POSIX_SHELL.test(shell)
    ? (flags.length === 1 && (last === '-lc' || last === '-c')) || (flags.length === 2 && flags[0] === '-l' && last === '-c')
    : POWERSHELL.test(shell) ? (last === '-command' || last === '-c') && flags.slice(0, -1).every((flag) => /^-(?:nologo|noprofile|noninteractive)$/.test(flag))
      : CMD.test(shell) ? last === '/c' && flags.every((flag) => /^\/[dsc]$/.test(flag))
        : false
  return wrapped ? script : null
}

// What only reads, run with nobody there to ask (an automatic investigation): plain reading and
// searching, git's and gh's reads. A flag that writes a file or runs a program, or anything it
// does not know, is not one.
const READ_COMMANDS = new Set([
  'ls', 'cat', 'head', 'tail', 'wc', 'pwd', 'cd', 'rg', 'grep', 'egrep', 'fgrep', 'tree', 'file', 'stat', 'which',
  'du', 'df', 'find', 'sort', 'uniq', 'cut', 'tr', 'diff', 'cmp', 'basename', 'dirname', 'realpath', 'readlink',
  'jq', 'echo', 'printf', 'true', 'whoami', 'uname', 'git', 'gh'
])
// Short flags are matched inside a cluster too: `git grep -nOsh` is `-n -Osh`, `tree -ao f` is `-a -o f`.
const WRITING_FLAGS: Record<string, RegExp> = {
  find: /^-(delete|exec|execdir|ok|okdir|fprint|fprint0|fprintf|fls)$/,
  // --pre runs a program on every file searched, --hostname-bin runs one to name the host.
  rg: /^--(pre(-glob)?|hostname-bin)(=|$)/,
  sort: /^(-[a-zA-Z]*o|--output|--compress-program)/,
  // -o writes the listing; -R with -H writes an HTML page into every folder.
  tree: /^(-[a-zA-Z]*[oR]|--output)/,
  // -C compiles a magic file, written next to it.
  file: /^(-[a-zA-Z]*C|--compile)/,
  // --ext-diff, --textconv and cat-file --filters run what the repository's config names.
  git: /^(--output|-[a-zA-Z]*O|--open-files-in-pager|--ext-diff|--textconv|--filters)/
}
// Long options git and GNU getopt take abbreviated, so `--open=sh` is `--open-files-in-pager=sh`.
const WRITING_LONG_OPTIONS: Record<string, readonly string[]> = {
  git: ['output', 'open-files-in-pager', 'ext-diff', 'textconv', 'filters'],
  sort: ['output', 'compress-program'],
  file: ['compile']
}
function writes(tool: string, arg: string): boolean {
  if (WRITING_FLAGS[tool]?.test(arg)) return true
  const name = /^--([^=]+)/.exec(arg)?.[1]
  return !!name && !!WRITING_LONG_OPTIONS[tool]?.some((option) => option.startsWith(name))
}
// GNU uniq writes its second operand: `uniq in out`. These flags take the next word as a number.
const UNIQ_VALUE_FLAGS = new Set(['-f', '-s', '-w', '--skip-fields', '--skip-chars', '--check-chars'])
function uniqOperands(args: readonly string[]): number {
  let count = 0
  for (const [index, arg] of args.entries()) {
    const previous = args[index - 1] ?? ''
    if (arg.startsWith('-') && arg !== '-') continue
    // A redirection readsOnly already vetted, and the target a bare `>` or `&>` names.
    if (/^\d?>>?|^&>/.test(arg) || /^(\d?>>?|&>)$/.test(previous)) continue
    if (UNIQ_VALUE_FLAGS.has(previous)) continue
    count++
  }
  return count
}

// Whether the shell would run the words as typed. Unquoted, it expands $VAR, ${…}, $'…', globs and
// braces, so `-exe${X}c`, `{-exec,sh,{},+}` and a file named `--pre=sh` matched by `*` all become
// flags no check here sees; `$` still expands inside double quotes. A `>` or `<` that does not
// start a word (`cat a>b`, `cat <>f`) redirects all the same. A `~` is let through where it only
// names a home folder. False for any of these: the agent can quote, or ask.
function plainShell(command: string): boolean {
  let word = ''
  const words: string[] = []
  for (let at = 0; at < command.length; at++) {
    const char = command.charAt(at)
    if (char === "'") {
      const close = command.indexOf("'", at + 1)
      if (close < 0) return false
      word += 'q'
      at = close
    } else if (char === '"') {
      let close = at + 1
      for (; close < command.length && command[close] !== '"'; close++) {
        if (command[close] === '\\') close++
        else if (command[close] === '$' || command[close] === '`') return false
      }
      if (close >= command.length) return false
      word += 'q'
      at = close
    } else if (char === '\\') {
      word += 'q'
      at++
    } else if (/\s/.test(char) || char === ';' || char === '|' || (char === '&' && !word.endsWith('>'))) {
      if (word) words.push(word)
      word = ''
    } else {
      word += char
    }
  }
  if (word) words.push(word)
  return words.every((each) =>
    !/[$`{}*?[\]<]/.test(each) &&
    (!each.includes('~') || /^~(\/[^~]*)?$/.test(each)) &&
    (!each.includes('>') || /^(\d?>>?|&>)[^>]*$/.test(each))
  )
}

// gh reaches whichever host it is pointed at: a repository named host/owner/repo or a URL sends the
// request there, the host name included, and --web opens a browser. Only owner/repo on gh's own host.
const GH_REPO = /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/
function ghStaysHome(args: readonly string[]): boolean {
  // A search's words are its query (is:open, label:x/y), sent to gh's own host.
  const query = args[0] === 'search'
  for (const [index, arg] of args.entries()) {
    if (/^-[a-zA-Z]*w/.test(arg) || /^--web(=|$)/.test(arg) || arg.includes('://')) return false
    const repo = arg === '-R' || arg === '--repo' ? args[index + 1] ?? '' : /^(?:-R|--repo=)(.+)$/.exec(arg)?.[1]
    if (repo !== undefined && !GH_REPO.test(repo)) return false
    if (!query && !arg.startsWith('-') && (arg.includes(':') || (arg.match(/\//g)?.length ?? 0) > 1)) return false
  }
  return true
}

const GIT_READS = new Set(['log', 'diff', 'show', 'status', 'blame', 'rev-parse', 'ls-files', 'ls-tree', 'grep', 'describe', 'shortlog', 'cat-file', 'merge-base'])
// Subcommands that only list when given no more than these flags.
const GIT_LISTS: Record<string, ReadonlySet<string>> = {
  branch: new Set(['-a', '-r', '-v', '-vv', '--list', '--show-current', '--all', '--remotes']),
  tag: new Set(['-l', '--list']),
  remote: new Set(['-v']),
  stash: new Set(['list'])
}
const GH_READS: Record<string, ReadonlySet<string> | 'any'> = {
  issue: new Set(['view', 'list', 'status']),
  pr: new Set(['view', 'list', 'status', 'diff', 'checks']),
  run: new Set(['view', 'list']),
  release: new Set(['view', 'list']),
  repo: new Set(['view']),
  label: new Set(['list']),
  search: 'any'
}

function readsOnly(words: readonly string[]): boolean {
  const [tool = '', ...args] = words
  if (!READ_COMMANDS.has(tool)) return false
  for (const [index, arg] of args.entries()) {
    if (writes(tool, arg)) return false
    if (!/^\d?>>?/.test(arg) && arg !== '&>') continue
    const target = /^\d?>>?(.+)$/.exec(arg)?.[1] ?? args[index + 1] ?? ''
    if (!/^(&\d|\/dev\/null)$/.test(target)) return false
  }
  if (tool === 'uniq' && uniqOperands(args) > 1) return false
  if (tool === 'git') {
    // Only the repository the agent works in: -C <dir> (or cd, see readOnlyCommand) can pick a bare
    // repository checked in as files, whose own config runs programs (core.fsmonitor, a textconv).
    // Any other flag first (-c core.pager=…) could run a program too.
    const rest = args[0] === '--no-pager' ? args.slice(1) : args
    const [sub = '', ...more] = rest
    if (GIT_READS.has(sub)) return true
    const lists = GIT_LISTS[sub]
    return !!lists && more.every((arg) => lists.has(arg))
  }
  if (tool === 'gh') {
    const [sub = '', action = ''] = args
    const reads = GH_READS[sub]
    return (reads === 'any' || !!reads?.has(action)) && ghStaysHome(args)
  }
  return true
}

// Whether every part of the command only reads; false for what cannot be read as plain words.
export function readOnlyCommand(command: string): boolean {
  if (!plainShell(command)) return false
  const read = tokens(command.trim())
  if (!read || read.length === 0 || read.some((token) => token.operator && token.word === '&')) return false
  const parts: string[][] = []
  let part: string[] = []
  for (const token of read) {
    if (!token.operator) { part.push(token.word); continue }
    parts.push(part)
    part = []
  }
  parts.push(part)
  // git after a cd may be in a repository the agent was not given (see readsOnly).
  const cd = parts.findIndex((words) => words[0] === 'cd')
  if (cd >= 0 && parts.slice(cd + 1).some((words) => words[0] === 'git')) return false
  return parts.every((words) => words.length === 0 || readsOnly(words)) && parts.some((words) => words.length > 0)
}
