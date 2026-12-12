import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import type { AgentLaunch, AgentStage } from '../agent-adapter'
import { parse } from 'smol-toml'
import { CODEX_UNWATCHED_OFF, prepareCodexUnwatched } from './codex-unwatched'

// No app connectors, plugins or the rest that reaches out unasked.
const off = CODEX_UNWATCHED_OFF.flatMap((feature) => ['-c', `features.${feature}=false`])

const base: AgentLaunch = { providerSessionId: null, resume: false, handoffPath: null, extraProjects: [] }
let root: string
let account: string
let stage: AgentStage
beforeEach(() => {
  root = mkdtempSync(path.join(os.tmpdir(), 'antumi-codex-unwatched-'))
  account = path.join(root, 'account')
  mkdirSync(account)
  stage = { sessionsRoot: path.join(root, 'sessions'), conversationId: 'conversation', stageId: 'stage', planOnly: false }
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

it('runs on the user\'s config without trusted projects, MCP servers, hooks or web search', async () => {
  writeFileSync(path.join(account, 'config.toml'), 'model = "gpt-x"\n[projects."/repo"]\ntrust_level = "trusted"\n[mcp_servers.x]\ncommand = "x"\n[hooks]\nstop = "x"\n')
  writeFileSync(path.join(account, 'AGENTS.md'), 'be brief')
  writeFileSync(path.join(account, 'auth.json'), '{}')
  for (const name of ['rules', 'agents', 'skills', 'prompts', 'plugins']) mkdirSync(path.join(account, name), { recursive: true })
  const prepared = await prepareCodexUnwatched(stage, { ...base, unwatched: true, account: { id: 'work', env: { CODEX_HOME: account } } }, {})
  const home = prepared.env?.CODEX_HOME ?? ''
  expect(home).not.toBe(account)
  expect(readFileSync(path.join(home, 'config.toml'), 'utf8').trim()).toBe('model = "gpt-x"')
  expect(readFileSync(path.join(home, 'AGENTS.md'), 'utf8')).toBe('be brief')
  // The user's threads and credentials, linked rather than copied.
  expect(lstatSync(path.join(home, 'auth.json')).isSymbolicLink()).toBe(true)
  expect(lstatSync(path.join(home, 'sessions')).isSymbolicLink()).toBe(true)
  // Never the user's own rules (whose allows run a command unasked, outside the sandbox), roles or skills.
  for (const name of ['rules', 'agents', 'skills', 'prompts', 'plugins']) expect(existsSync(path.join(home, name))).toBe(false)
  expect(existsSync(path.join(account, 'sessions'))).toBe(true)
  expect(prepared.env?.CODEX_SQLITE_HOME).toBe(account)
  expect(prepared.args).toEqual(['-c', `sqlite_home=${JSON.stringify(account)}`, '-c', `log_dir=${JSON.stringify(path.join(account, 'log'))}`, '-c', 'web_search="disabled"', '-c', 'approvals_reviewer="user"', ...off])
})

it('leaves out a reviewer answering its approvals, in each profile too', async () => {
  writeFileSync(path.join(account, 'config.toml'), 'approvals_reviewer = "auto_review"\nprofile = "p"\n[profiles.p]\napprovals_reviewer = "auto_review"\nmodel = "gpt-x"\n')
  const prepared = await prepareCodexUnwatched(stage, { ...base, unwatched: true, account: { id: 'work', env: { CODEX_HOME: account } } }, {})
  const home = prepared.env?.CODEX_HOME ?? ''
  const written = readFileSync(path.join(home, 'config.toml'), 'utf8')
  expect(written).not.toContain('approvals_reviewer')
  expect(written).toContain('model = "gpt-x"')
  expect(prepared.args).toEqual(expect.arrayContaining(['-c', 'approvals_reviewer="user"']))
})

it('folds the active profile in and drops every profile, role config file and notify', async () => {
  writeFileSync(path.join(account, 'config.toml'), [
    'model = "gpt-x"', 'web_search = "disabled"', 'notify = ["notify-send"]', 'profile = "work"',
    '[features]', 'apps = false', 'fast_mode = true', 'goals = true', 'chronicle = true',
    '[profiles.work]', 'web_search = "live"', 'model = "gpt-y"',
    '[profiles.work.features]', 'apps = true',
    '[profiles.other]', 'model = "gpt-z"',
    '[agents]', 'max_threads = 2',
    '[agents.reviewer]', 'description = "Reviews"', 'config_file = "/Users/x/.codex/agents/r.toml"', ''
  ].join('\n'))
  const prepared = await prepareCodexUnwatched(stage, { ...base, unwatched: true, account: { id: 'work', env: { CODEX_HOME: account } } }, {})
  const written = parse(readFileSync(path.join(prepared.env?.CODEX_HOME ?? '', 'config.toml'), 'utf8')) as Record<string, unknown>
  expect(written).toEqual({
    // A feature turned on that is not known to be safe (apps, from the profile; goals; chronicle) is left out.
    model: 'gpt-y', web_search: 'live', features: { fast_mode: true },
    agents: { max_threads: 2, reviewer: { description: 'Reviews' } }
  })
  // What the profile turned on, the top-level -c turns off again: no profile outranks it now.
  expect(prepared.args).toEqual(expect.arrayContaining(['-c', 'web_search="disabled"', '-c', 'features.apps=false']))
})

it('builds on the isolated history home, and leaves a watched run as it was', async () => {
  const earlier = { env: { CODEX_HOME: account, CODEX_SQLITE_HOME: account }, args: ['-c', 'sqlite_home="h"'] }
  expect(await prepareCodexUnwatched(stage, base, earlier)).toBe(earlier)
  const prepared = await prepareCodexUnwatched(stage, { ...base, unwatched: true }, earlier)
  expect(prepared.env).toMatchObject({ CODEX_SQLITE_HOME: account })
  expect(prepared.args).toEqual(['-c', 'sqlite_home="h"', '-c', 'web_search="disabled"', '-c', 'approvals_reviewer="user"', ...off])
})

it('does not start on a config it cannot read', async () => {
  writeFileSync(path.join(account, 'config.toml'), '[[broken')
  await expect(prepareCodexUnwatched(stage, { ...base, unwatched: true, account: { id: 'work', env: { CODEX_HOME: account } } }, {})).rejects.toMatchObject({ reason: 'codex-config-unreadable' })
})
