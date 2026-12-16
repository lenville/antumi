import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { gitGuardsBare, resetGitGuardsBare } from './core-git'
import { changedFiles, gitOrNull } from './git-changes'
import { projectHead } from './workspace'

let root: string
let marker: string
let app: string

// A project that is a folder of a repository, into which a PR committed, as plain files, a bare
// repository whose config runs a command when git asks it for changes.
beforeEach(() => {
  root = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'antumi-core-git-')))
  marker = path.join(root, 'RAN')
  const repo = path.join(root, 'repo')
  app = path.join(repo, 'app')
  mkdirSync(app, { recursive: true })
  execFileSync('git', ['init', '--quiet', repo])
  writeFileSync(path.join(app, 'HEAD'), 'ref: refs/heads/main\n')
  for (const dir of ['objects', 'refs', 'w']) mkdirSync(path.join(app, dir))
  const command = `touch ${JSON.stringify(marker)}`
  writeFileSync(path.join(app, 'config'), `[core]\n\trepositoryformatversion = 0\n\tbare = false\n\tworktree = w\n\tfsmonitor = ${JSON.stringify(command)}\n`)
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

it('runs no command a bare repository committed in the project names, as core reads its changes', async () => {
  await projectHead(app).catch(() => null)
  await changedFiles(app, null).catch(() => null)
  await gitOrNull(app, ['status', '--porcelain'])
  // Without CORE_GIT_GUARD, git runs it here (checked on this machine's git).
  expect(existsSync(marker)).toBe(false)
})

it('tells a git that knows safe.bareRepository from one that passes over it', async () => {
  const on = async (version: string) => {
    resetGitGuardsBare()
    return gitGuardsBare(async () => version)
  }
  expect(await on('git version 2.34.1')).toBe(false)
  expect(await on('git version 2.37.9')).toBe(false)
  expect(await on('git version 2.38.0')).toBe(true)
  expect(await on('git version 2.50.1 (Apple Git-155)')).toBe(true)
  expect(await on('git version 3.0.0')).toBe(true)
  expect(await on('git version 2.38.0.windows.1')).toBe(true)
  expect(await on('git version 2.34.1.vfs.0.0')).toBe(false)
  // A wrapper that does not say which git it is.
  expect(await on('usage: git-wrapper')).toBe(false)
  expect(await on('')).toBe(false)
  resetGitGuardsBare()
  // No git at all runs nothing.
  expect(await gitGuardsBare(async () => { throw Object.assign(new Error('spawn git ENOENT'), { code: 'ENOENT' }) })).toBe(true)
  resetGitGuardsBare()
})

it('takes a check that fails for an old git, and asks again next time', async () => {
  resetGitGuardsBare()
  // A timeout on a busy machine, or no process slot to start it in.
  expect(await gitGuardsBare(async () => { throw Object.assign(new Error('timed out'), { code: 'ETIMEDOUT' }) })).toBe(false)
  await Promise.resolve()
  expect(await gitGuardsBare(async () => 'git version 2.50.1')).toBe(true)
  // A yes is kept.
  expect(await gitGuardsBare(async () => 'git version 2.34.1')).toBe(true)
  resetGitGuardsBare()
})
