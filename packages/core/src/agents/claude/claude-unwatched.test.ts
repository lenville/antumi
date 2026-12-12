import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import type { AgentLaunch, AgentStage } from '../agent-adapter'
import { prepareClaudeUnwatched } from './claude-unwatched'

const base: AgentLaunch = { providerSessionId: null, resume: false, handoffPath: null, extraProjects: [] }
let root: string
let stage: AgentStage
beforeEach(() => {
  root = mkdtempSync(path.join(os.tmpdir(), 'antumi-claude-unwatched-'))
  stage = { sessionsRoot: path.join(root, 'sessions'), conversationId: 'conversation', stageId: 'stage', planOnly: false }
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

it('keeps of the user\'s settings only how Claude signs in and its model, in a private file', async () => {
  writeFileSync(path.join(root, 'settings.json'), JSON.stringify({
    env: { ANTHROPIC_BASE_URL: 'https://gateway.example' }, apiKeyHelper: 'helper', model: 'opus',
    permissions: { allow: ['Bash(curl:*)', 'WebFetch'] }, hooks: { Stop: [] }, enabledPlugins: { x: true }, statusLine: { type: 'command', command: 'x' }
  }))
  const account = { id: 'work', env: { CLAUDE_CONFIG_DIR: root } }
  const { args = [] } = await prepareClaudeUnwatched(stage, { ...base, unwatched: true, account, nativeMemory: 'off' })
  expect(args[0]).toBe('--settings')
  const file = args[1]!
  expect(statSync(file).mode & 0o077).toBe(0)
  expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual({
    env: { ANTHROPIC_BASE_URL: 'https://gateway.example', CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1' }, apiKeyHelper: 'helper', model: 'opus',
    autoMemoryEnabled: false, disableAllHooks: true, crossSessionInbound: 'refuse',
    useAutoModeDuringPlan: false, permissions: { disableAutoMode: 'disable' }
  })
  expect(await prepareClaudeUnwatched(stage, { ...base, account })).toEqual({})
})

it('does not start on settings it cannot read', async () => {
  writeFileSync(path.join(root, 'settings.json'), '{')
  await expect(prepareClaudeUnwatched(stage, { ...base, unwatched: true, account: { id: 'work', env: { CLAUDE_CONFIG_DIR: root } } })).rejects.toMatchObject({ reason: 'claude-settings-unreadable' })
})
