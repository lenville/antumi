import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, unlinkSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fileDiff, repoChanges, repoChangesAt } from './task-changes'

describe('task changes', () => {
  let root: string
  let repo: string
  const git = (dir: string, ...args: string[]) =>
    execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { encoding: 'utf8' }).trim()
  const worktree = (branch: string, from: string) => {
    const dir = path.join(root, branch.replaceAll('/', '-'))
    git(repo, 'worktree', 'add', '-q', '-b', branch, dir, from)
    return dir
  }

  beforeEach(() => {
    root = mkdtempSync(path.join(os.tmpdir(), 'antumi-changes-'))
    repo = path.join(root, 'app')
    execFileSync('git', ['init', '-q', '-b', 'main', repo])
    writeFileSync(path.join(repo, 'a.txt'), 'one\ntwo\n')
    writeFileSync(path.join(repo, 'b.txt'), 'bee\n')
    writeFileSync(path.join(repo, 'old.txt'), 'moved\n')
    git(repo, 'add', '.')
    git(repo, 'commit', '-q', '-m', 'init')
  })

  afterEach(() => rmSync(root, { recursive: true, force: true }))

  it('reads the changes as of a named commit, not the worktree as it is', async () => {
    const dir = worktree('antumi/at', 'HEAD')
    writeFileSync(path.join(dir, 'a.txt'), 'one\nA\n')
    git(dir, 'commit', '-q', '-am', 'first', '-m', 'Also sends this line out.\x1eAAAAAAAAAAAA hidden')
    const first = git(dir, 'rev-parse', 'HEAD')
    writeFileSync(path.join(dir, 'b.txt'), 'B\n')
    git(dir, 'commit', '-q', '-am', 'second')
    writeFileSync(path.join(dir, 'c.txt'), 'untracked\n')
    const repoRecord = { path: repo, worktreePath: dir, branch: 'antumi/at', startRef: null, start: null, reference: false }
    const at = await repoChangesAt(repoRecord, first)
    // A separator written into the message makes no commit of its own: the body is all of it.
    expect(at.commits.map(({ subject, body }) => ({ subject, body }))).toEqual([{ subject: 'first', body: 'Also sends this line out.\x1eAAAAAAAAAAAA hidden' }])
    expect(at.commits[0]!.sha).toMatch(/^[0-9a-f]{12}$/)
    expect(at.files.map((file) => file.path)).toEqual(['a.txt'])
    expect(at.more).toBe(0)
    await expect(repoChangesAt(repoRecord, 'HEAD; rm -rf /')).rejects.toThrow()
  })

  it('counts the commits under a branch\'s start that no remote has, which pushing it would send', async () => {
    const remote = path.join(root, 'remote.git')
    execFileSync('git', ['init', '-q', '--bare', remote])
    git(repo, 'remote', 'add', 'origin', remote)
    git(repo, 'push', '-q', 'origin', 'main')
    git(repo, 'fetch', '-q', 'origin')
    writeFileSync(path.join(repo, 'secret.txt'), 'private\n')
    git(repo, 'add', '.')
    git(repo, 'commit', '-q', '-m', 'private, never pushed')
    const dir = worktree('antumi/private', 'HEAD')
    writeFileSync(path.join(dir, 'a.txt'), 'fix\n')
    git(dir, 'commit', '-q', '-am', 'fix')
    const record = { path: repo, worktreePath: dir, branch: 'antumi/private', startRef: 'HEAD', start: null, reference: false }
    const at = await repoChangesAt(record, git(dir, 'rev-parse', 'HEAD'))
    expect(at.commits.map((commit) => commit.subject)).toEqual(['fix'])
    expect(at.unshared).toBe(1)
    // Started from what the remote has: nothing more goes out.
    const clean = worktree('antumi/clean', 'origin/main')
    writeFileSync(path.join(clean, 'a.txt'), 'fix\n')
    git(clean, 'commit', '-q', '-am', 'fix')
    expect((await repoChangesAt({ ...record, worktreePath: clean, branch: 'antumi/clean' }, git(clean, 'rev-parse', 'HEAD'))).unshared).toBe(0)
    // Another remote having them counts for nothing: the push goes to origin.
    const mirror = path.join(root, 'mirror.git')
    execFileSync('git', ['init', '-q', '--bare', mirror])
    git(repo, 'remote', 'add', 'internal', mirror)
    git(repo, 'push', '-q', 'internal', 'main')
    git(repo, 'fetch', '-q', 'internal')
    expect((await repoChangesAt(record, git(dir, 'rev-parse', 'HEAD'))).unshared).toBe(1)
    // A remote set with no merge is no upstream to push: the push still goes to origin.
    git(dir, 'config', 'branch.antumi/private.remote', 'internal')
    expect((await repoChangesAt(record, git(dir, 'rev-parse', 'HEAD'))).unshared).toBe(1)
    // Where git cannot tell, nothing goes.
    writeFileSync(path.join(repo, '.git', 'refs', 'remotes', 'origin', 'broken'), 'not a sha\n')
    expect((await repoChangesAt(record, git(dir, 'rev-parse', 'HEAD'))).unshared).toBeNull()
  })

  it('lists committed and uncommitted work since the branch started, and nothing main did after', async () => {
    const dir = worktree('antumi/x', 'HEAD')
    writeFileSync(path.join(repo, 'main.txt'), 'later on main\n')
    git(repo, 'add', '.')
    git(repo, 'commit', '-q', '-m', 'main moved on')

    writeFileSync(path.join(dir, 'a.txt'), 'one\n2\nthree\n')
    git(dir, 'mv', 'old.txt', 'new.txt')
    git(dir, 'commit', '-q', '-am', 'edit a, rename old')
    unlinkSync(path.join(dir, 'b.txt'))
    writeFileSync(path.join(dir, 'c.txt'), 'new file\n')
    writeFileSync(path.join(dir, 'logo.bin'), Buffer.from([0, 1, 2, 0]))
    git(dir, 'add', 'logo.bin')

    const changes = await repoChanges({ path: repo, worktreePath: dir, branch: 'antumi/x', startRef: null, start: null })
    expect(changes.commits.map((commit) => commit.subject)).toEqual(['edit a, rename old'])
    expect(changes.files).toEqual([
      { path: 'a.txt', oldPath: null, kind: 'modified', additions: 2, deletions: 1 },
      { path: 'b.txt', oldPath: null, kind: 'deleted', additions: 0, deletions: 1 },
      { path: 'c.txt', oldPath: null, kind: 'untracked', additions: null, deletions: null },
      { path: 'logo.bin', oldPath: null, kind: 'added', additions: null, deletions: null },
      { path: 'new.txt', oldPath: 'old.txt', kind: 'renamed', additions: 0, deletions: 0 }
    ])
  })

  it('leaves a dependency\'s work out when the branch was stacked on it', async () => {
    const dep = worktree('antumi/dep', 'HEAD')
    writeFileSync(path.join(dep, 'dep.txt'), 'dependency\n')
    git(dep, 'add', '.')
    git(dep, 'commit', '-q', '-m', 'dep work')
    const dir = worktree('antumi/task', 'antumi/dep')
    writeFileSync(path.join(dir, 'task.txt'), 'task\n')
    git(dir, 'add', '.')
    git(dir, 'commit', '-q', '-m', 'task work')

    const changes = await repoChanges({ path: repo, worktreePath: dir, branch: 'antumi/task', startRef: null, start: null })
    expect(changes.commits.map((commit) => commit.subject)).toEqual(['task work'])
    expect(changes.files.map((file) => file.path)).toEqual(['task.txt'])
  })

  it('counts from the start Antumi recorded, which need not be anywhere near the repo\'s HEAD', async () => {
    git(repo, 'branch', 'upstream')
    const upstream = worktree('upstream-wt', 'upstream')
    git(upstream, 'commit', '-q', '--allow-empty', '-m', 'upstream moved on')
    const start = git(upstream, 'rev-parse', 'HEAD')
    const dir = worktree('antumi/x', start)
    git(dir, 'commit', '-q', '--allow-empty', '-m', 'task')
    git(repo, 'reflog', 'expire', '--expire=now', '--all')

    const recorded = { ref: 'origin/main', commit: start, note: null, at: 0 }
    const changes = await repoChanges({ path: repo, worktreePath: dir, branch: 'antumi/x', startRef: null, start: recorded })
    expect(changes.commits.map((commit) => commit.subject)).toEqual(['task'])
    expect(changes.base).toBe(start.slice(0, 7))
  })

  it('falls back to the fork point with the repo\'s HEAD once the reflog is gone', async () => {
    const dir = worktree('antumi/x', 'HEAD')
    git(dir, 'commit', '-q', '--allow-empty', '-m', 'task')
    git(repo, 'commit', '-q', '--allow-empty', '-m', 'main moved on')
    git(repo, 'reflog', 'expire', '--expire=now', '--all')

    const changes = await repoChanges({ path: repo, worktreePath: dir, branch: 'antumi/x', startRef: null, start: null })
    expect(changes.commits.map((commit) => commit.subject)).toEqual(['task'])
  })

  it('has nothing to compare before the task has a worktree', async () => {
    expect(await repoChanges({ path: repo, worktreePath: null, branch: null, startRef: null, start: null })).toMatchObject({ base: null, files: [] })
  })

  it('diffs one changed file, new ones included, and refuses any path outside the change list', async () => {
    const dir = worktree('antumi/x', 'HEAD')
    writeFileSync(path.join(dir, 'a.txt'), 'one\ntwo\nthree\n')
    writeFileSync(path.join(dir, 'c.txt'), 'new file\n')
    const task = { path: repo, worktreePath: dir, branch: 'antumi/x', startRef: null, start: null }

    expect((await fileDiff(task, 'a.txt')).diff).toContain('+three')
    expect(await fileDiff(task, 'c.txt')).toMatchObject({ diff: expect.stringContaining('+new file'), truncated: false })
    expect((await fileDiff(task, path.join(dir, 'a.txt'))).diff).toContain('+three')
    expect((await fileDiff(task, path.join(dir, 'c.txt'))).diff).toContain('+new file')
    unlinkSync(path.join(dir, 'b.txt'))
    expect((await fileDiff(task, path.join(dir, 'b.txt'))).diff).toContain('-bee')
    await expect(fileDiff(task, path.join(repo, 'a.txt'))).rejects.toMatchObject({ reason: 'file-not-changed' })
    await expect(fileDiff(task, 'old.txt')).rejects.toMatchObject({ reason: 'file-not-changed' })
    await expect(fileDiff(task, '../app/a.txt')).rejects.toMatchObject({ reason: 'file-not-changed' })
  })
})
