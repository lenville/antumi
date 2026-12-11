import { trackedBranch, type FileDiff, type RepoChanges, type TaskRepo } from '@antumi/protocol'
import { changedFileAt, changedFiles, commitsPast, commitsSince, committedFiles, diffOf, git, gitOrNull } from './git-changes'
import { Rejection } from './rejection'

// Where the task's branch started: the commit Antumi recorded when it made the branch, or for a
// branch made before that was recorded, the first entry of its reflog. Pulled back to an ancestor
// in case the branch was rebased since. Without either (the reflog expired, or the branch came
// from elsewhere) the fork point with the repo's own HEAD will do. Either way a branch stacked on
// a dependency's does not count that dependency's work as its own.
async function branchBase(repo: TaskRepo & { worktreePath: string }, head = 'HEAD'): Promise<string | null> {
  const reflog = !repo.start && repo.branch ? await gitOrNull(repo.worktreePath, ['reflog', 'show', '--format=%H', `refs/heads/${repo.branch}`]) : null
  const created = repo.start?.commit ?? reflog?.split('\n').at(-1)
  const start = created ?? (await gitOrNull(repo.path, ['rev-parse', 'HEAD']))
  return start ? gitOrNull(repo.worktreePath, ['merge-base', start, head]) : null
}

// The full base commit rides along so a diff never has to resolve the short one again.
async function inspect(repo: TaskRepo): Promise<{ changes: RepoChanges; base: string | null }> {
  const none = { changes: { path: repo.path, branch: repo.branch, base: null, commits: [], files: [] }, base: null }
  if (!repo.worktreePath) return none
  const base = await branchBase({ ...repo, worktreePath: repo.worktreePath })
  if (!base) return none
  const [commits, files] = await Promise.all([commitsSince(repo.worktreePath, base), changedFiles(repo.worktreePath, base)])
  return { changes: { path: repo.path, branch: repo.branch, base: base.slice(0, 7), commits, files }, base }
}

export async function repoChanges(repo: TaskRepo): Promise<RepoChanges> {
  return (await inspect(repo)).changes
}

// The task's changes as of one commit (a delivery's go-ahead names it): its commits since the
// branch started, how many more there are, and the files it changed; the working tree aside.
// unshared: commits under where the branch started that the remote it would be pushed to lacks.
// Pushing the commit sends them along, though they are not the task's and no list of its changes
// shows them. null where that could not be told, which lets nothing out either.
export async function repoChangesAt(repo: TaskRepo, head: string): Promise<RepoChanges & { more: number; unshared: number | null }> {
  if (!repo.worktreePath || !/^[0-9a-f]{7,64}$/.test(head)) throw new Rejection('file-not-changed', `${repo.path} has no commit ${head}`)
  const base = await branchBase({ ...repo, worktreePath: repo.worktreePath }, head)
  if (!base) throw new Rejection('file-not-changed', `${repo.path} has no base for ${head}`)
  const [commits, files, more, unshared] = await Promise.all([commitsSince(repo.worktreePath, base, head, true), committedFiles(repo.worktreePath, base, head), commitsPast(repo.worktreePath, base, head), unsharedUnder(repo.worktreePath, base, repo.branch)])
  return { path: repo.path, branch: repo.branch, base: base.slice(0, 7), commits, files, more, unshared }
}

// How many commits reachable from base the push remote's tracking branches lack: the remote
// pushBranch picks for the branch (its upstream's, else origin, else the first). None in a repo
// with no remote, which nothing is pushed from; null where git could not tell.
export async function unsharedUnder(dir: string, base: string, branch: string | null): Promise<number | null> {
  const listed = await git(dir, ['remote']).then((out) => out.split('\n').map((name) => name.trim()).filter(Boolean), () => null)
  if (listed === null) return null
  if (!listed.length) return 0
  // The upstream as pushBranch reads it: the branch's %(upstream), which needs its merge set too.
  const upstream = branch ? (await gitOrNull(dir, ['for-each-ref', '--format=%(upstream)', `refs/heads/${branch}`]))?.trim() : undefined
  const remote = trackedBranch({ upstream: upstream || null })?.remote ?? (listed.includes('origin') ? 'origin' : listed[0]!)
  // A URL, or a name git would read as a pattern, has no tracking branches to count against.
  if (!listed.includes(remote) || /[*?[\\]/.test(remote)) return null
  const count = await git(dir, ['rev-list', '--count', base, '--not', `--remotes=${remote}`]).then((out) => Number(out.trim()), () => null)
  return count !== null && Number.isInteger(count) ? count : null
}

// Only a file the change list names can be read, so the path cannot reach outside the worktree.
export async function fileDiff(repo: TaskRepo, file: string): Promise<FileDiff> {
  const { changes, base } = await inspect(repo)
  const changed = repo.worktreePath ? await changedFileAt(repo.worktreePath, changes.files, file) : undefined
  if (!repo.worktreePath || !base || !changed) throw new Rejection('file-not-changed', `${file} is not among the task's changes`)
  return diffOf(repo.worktreePath, base, changed)
}
