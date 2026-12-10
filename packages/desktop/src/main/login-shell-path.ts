import { mkdtemp, realpath, rm } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { posix, win32 } from 'node:path'
import { AGENT_KINDS, agentDescriptor } from '@antumi/protocol'
import { runLoginShell } from '@antumi/protocol/node'

const PATH_MARK = '__ANTUMI_PATH__'
const PRINT_PATH = `printf '${PATH_MARK}%s${PATH_MARK}' "$PATH"`

// What a shell printed to stdout, by the deadline at the latest.
export type ShellRun = (shell: string, args: string[], cwd?: string) => Promise<string>

// A shell's rc files may print lines of their own, so the PATH comes between marks.
export function markedPath(stdout: string): string | null {
  const parts = stdout.split(PATH_MARK)
  return parts.length >= 3 ? parts[1] ?? null : null
}

// Whether a PATH, as the shell gave it before anything was taken out, looks a program up from
// where a command runs: an empty or relative entry, or one made from the folder it was asked in
// ($PWD/bin). An agent that sets its shell up from the user's config has that entry back in the
// project, whatever PATH it was started with, so core lets no command run unasked (command-rules).
// Windows: a drive-less entry, or an empty one between two (Git Bash reads it as the folder).
export function lookupsHere(path: string, platform: NodeJS.Platform, asked: readonly string[] = []): boolean {
  if (platform === 'win32') {
    const parts = path.split(';')
    return parts.some((entry, index) => entry === '' ? index > 0 && index < parts.length - 1 : !/^(?:[A-Za-z]:[\\/]|\\\\)/.test(entry))
  }
  return path.split(':').some((entry) => !entry.startsWith('/') || asked.some((dir) => entry === dir || entry.startsWith(`${dir}/`)))
}

export type LoginShell = { path: string; relative: boolean }

// A GUI app inherits launchd's PATH, which has no homebrew or ~/.local: the agents and the
// user's shell live there, so ask the login shell once and pass the result down. Interactive,
// because nvm, bun and the like add themselves in ~/.zshrc or ~/.bashrc, which only such a shell
// reads; a login shell alone when that one fails or hangs.
export async function loginShellPath(platform: NodeJS.Platform = process.platform, env: NodeJS.ProcessEnv = process.env, run: ShellRun = runLoginShell, home = homedir()): Promise<string> {
  return (await loginShell(platform, env, run, home)).path
}

// Asked in an empty folder of its own, so an entry made from the folder shows as one.
export async function loginShell(platform: NodeJS.Platform = process.platform, env: NodeJS.ProcessEnv = process.env, run: ShellRun = runLoginShell, home = homedir()): Promise<LoginShell> {
  if (platform === 'win32') {
    const raw = env.PATH ?? ''
    const parts = raw.split(';').filter(Boolean)
    const local = env.LOCALAPPDATA
    const installed = local ? AGENT_KINDS.flatMap((kind) => agentDescriptor(kind).windowsPathDirs ?? []).map((dir) => win32.join(local, dir)) : []
    for (const dir of installed) {
      if (!parts.some((part) => part.toLowerCase() === dir.toLowerCase())) parts.push(dir)
    }
    return { path: parts.join(';'), relative: lookupsHere(raw, platform) }
  }
  const shell = env.SHELL || (platform === 'linux' ? '/bin/sh' : '/bin/zsh')
  const folder = await mkdtemp(posix.join(tmpdir(), 'antumi-shell-')).catch(() => undefined)
  try {
    const asked = folder ? [...new Set([folder, await realpath(folder).catch(() => folder)])] : []
    const found = markedPath(await run(shell, ['-i', '-l', '-c', PRINT_PATH], folder)) ?? markedPath(await run(shell, ['-l', '-c', PRINT_PATH], folder))
    const raw = found ?? env.PATH ?? ''
    const parts = raw.split(':').filter(Boolean)
    // Where CLIs land that a Finder-launched app's minimal PATH misses.
    for (const dir of ['/opt/homebrew/bin', '/usr/local/bin', posix.join(home, '.local/bin')]) {
      if (!parts.includes(dir)) parts.push(dir)
    }
    return { path: parts.join(':'), relative: lookupsHere(raw, platform, asked) }
  } finally {
    if (folder) await rm(folder, { recursive: true, force: true }).catch(() => {})
  }
}
