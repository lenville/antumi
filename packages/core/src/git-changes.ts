import { realpath } from 'node:fs/promises'
import path from 'node:path'
import type { ChangedFile, Commit, FileDiff } from '@antumi/protocol'
import { execFileAsync, execFileBufferAsync } from './hidden-exec'
import { CORE_GIT_GUARD } from './core-git'


const MAX_COMMITS = 50
const MAX_DIFF_CHARS = 256 * 1024
// Large enough for a big diff to be cut on our terms rather than failing inside execFile.
const MAX_BUFFER = 16 * 1024 * 1024

// Resolve the parent, since deleted files and tracked symlinks still name entries in git.
async function canonicalFilePath(file: string): Promise<string> {
  let parent = path.dirname(file)
  while (true) {
    const canonical = await realpath(parent).catch(() => null)
    if (canonical) return path.join(canonical, path.relative(parent, file))
    const next = path.dirname(parent)
    if (next === parent) return file
    parent = next
  }
}

export async function changedFileAt(root: string, files: readonly ChangedFile[], file: string): Promise<ChangedFile | undefined> {
  if (!path.isAbsolute(file)) return files.find((each) => each.path === file)
  const [canonicalRoot, canonicalFile] = await Promise.all([realpath(root), canonicalFilePath(file)])
  const relative = path.relative(canonicalRoot, canonicalFile).split(path.sep).join('/')
  return files.find((each) => each.path === relative)
}

// Reads past this many wait their turn: hundreds of git at once slow every one of them down.
const MAX_READS = 8
let reading = 0
const waiting: Array<() => void> = []

async function readSlot<T>(run: () => Promise<T>): Promise<T> {
  if (reading < MAX_READS) reading++
  else await new Promise<void>((resolve) => waiting.push(resolve))
  try {
    return await run()
  } finally {
    const next = waiting.shift()
    if (next) next()
    else reading--
  }
}

// --no-optional-locks keeps every read off index.lock, which the agent's own git would trip on.
export async function git(dir: string, args: readonly string[]): Promise<string> {
  const { stdout } = await readSlot(() => execFileAsync('git', [...CORE_GIT_GUARD, '--no-optional-locks', '-C', dir, ...args], { maxBuffer: MAX_BUFFER }))
  return stdout
}

export async function gitOrNull(dir: string, args: readonly string[]): Promise<string | null> {
  try {
    return (await git(dir, args)).trim() || null
  } catch {
    return null
  }
}

export async function gitBytesOrNull(dir: string, args: readonly string[], maxBuffer: number): Promise<Buffer | null> {
  try {
    const { stdout } = await readSlot(() => execFileBufferAsync('git', [...CORE_GIT_GUARD, '--no-optional-locks', '-C', dir, ...args], { maxBuffer, timeout: 30_000 }))
    return stdout
  } catch {
    return null
  }
}

// One `git diff --raw --numstat -z -M` carries statuses then counts, halving full-tree git scans.
function parseDiffSummary(output: string): ChangedFile[] {
  const tokens = output.split('\0')
  const files: Array<Pick<ChangedFile, 'kind' | 'path' | 'oldPath'>> = []
  const counts = new Map<string, Pick<ChangedFile, 'additions' | 'deletions'>>()
  let i = 0
  while (i < tokens.length - 1 && (tokens[i] ?? '').startsWith(':')) {
    const token = tokens[i] ?? ''
    const status = token.slice(token.lastIndexOf(' ') + 1)
    if (status.startsWith('R') || status.startsWith('C')) {
      const renamed = status.startsWith('R')
      files.push({ kind: renamed ? 'renamed' : 'added', oldPath: renamed ? (tokens[i + 1] ?? '') : null, path: tokens[i + 2] ?? '' })
      i += 3
    } else {
      const kind = status === 'A' ? 'added' : status === 'D' ? 'deleted' : 'modified'
      files.push({ kind, oldPath: null, path: tokens[i + 1] ?? '' })
      i += 2
    }
  }
  // `--numstat -z` puts a rename's two paths in their own fields after an empty one; "-" marks binary.
  for (; i < tokens.length - 1; i++) {
    const match = /^(\d+|-)\t(\d+|-)\t(.*)$/s.exec(tokens[i] ?? '')
    if (!match) continue
    let file = match[3] ?? ''
    if (file === '') {
      file = tokens[i + 2] ?? ''
      i += 2
    }
    const count = (value: string | undefined) => (value === undefined || value === '-' ? null : Number(value))
    counts.set(file, { additions: count(match[1]), deletions: count(match[2]) })
  }
  return files.map((file) => ({ ...file, ...(counts.get(file.path) ?? { additions: null, deletions: null }) }))
}

// Everything in the working tree that differs from `base`, committed or not, plus untracked files.
// With no base (a repo without commits yet) staged additions and untracked files count.
export async function changedFiles(root: string, base: string | null): Promise<ChangedFile[]> {
  const [summary, untracked] = await Promise.all([
    git(root, base ? ['diff', '--raw', '--numstat', '-z', '-M', base] : ['diff', '--cached', '--raw', '--numstat', '-z', '-M']),
    git(root, ['ls-files', '--others', '--exclude-standard', '-z'])
  ])
  const tracked = parseDiffSummary(summary)
  const added = untracked.split('\0').filter(Boolean)
    .map((file) => ({ kind: 'untracked' as const, path: file, oldPath: null, additions: null, deletions: null }))
  return [...tracked, ...added].sort((a, b) => a.path.localeCompare(b.path))
}

// The files a commit changed from `base`, nothing of the working tree: what pushing it lets out.
export async function committedFiles(root: string, base: string, head: string): Promise<ChangedFile[]> {
  return parseDiffSummary(await git(root, ['diff', '--raw', '--numstat', '-z', '-M', base, head])).sort((a, b) => a.path.localeCompare(b.path))
}

// How many commits lie between base and head, past the ones commitsSince lists.
export async function commitsPast(root: string, base: string, head: string): Promise<number> {
  const count = Number((await git(root, ['rev-list', '--count', `${base}..${head}`])).trim())
  return Number.isFinite(count) ? Math.max(0, count - MAX_COMMITS) : 0
}

// bodies: each message past its subject too, cut at 4,000 characters, for a reader deciding what goes out.
export async function commitsSince(root: string, base: string, head = 'HEAD', bodies = false): Promise<Commit[]> {
  if (!bodies) {
    const log = await git(root, ['log', `--max-count=${MAX_COMMITS}`, '--format=%h%x00%s', `${base}..${head}`])
    return log.split('\n').filter(Boolean).map((line) => {
      const [sha = '', subject = ''] = line.split('\0')
      return { sha, subject }
    })
  }
  // Split on NUL alone, which no message can hold: three fields a commit, each ended by one.
  const fields = (await git(root, ['log', '-z', `--max-count=${MAX_COMMITS}`, '--format=%H%x00%s%x00%b', `${base}..${head}`])).split('\0')
  const commits: Commit[] = []
  for (let at = 0; at + 2 < fields.length; at += 3) {
    const [sha = '', subject = '', rest = ''] = fields.slice(at, at + 3)
    if (!/^[0-9a-f]{40,64}$/.test(sha)) throw new Error(`git log gave no commit id: ${sha.slice(0, 80)}`)
    const body = rest.trim()
    commits.push({ sha: sha.slice(0, 12), subject, ...(body ? { body: body.length > 4_000 ? `${body.slice(0, 3_990)}\n……` : body } : {}) })
  }
  return commits
}

// `file` must come from `changedFiles` for the same root and base, which keeps its path inside the tree.
export async function diffOf(root: string, base: string | null, file: ChangedFile): Promise<FileDiff> {
  let diff: string
  if (file.kind === 'untracked' || !base) {
    // --no-index exits 1 whenever the files differ, which for a new file is always.
    diff = await git(root, ['diff', '--no-ext-diff', '--no-index', '--', '/dev/null', file.path]).catch((error: unknown) => {
      if (error instanceof Error && 'stdout' in error && typeof error.stdout === 'string' && error.stdout) return error.stdout
      throw error
    })
  } else {
    diff = await git(root, ['diff', '--no-ext-diff', '-M', base, '--', ...(file.oldPath ? [file.oldPath] : []), file.path])
  }
  return diff.length > MAX_DIFF_CHARS ? { diff: diff.slice(0, MAX_DIFF_CHARS), truncated: true } : { diff, truncated: false }
}
