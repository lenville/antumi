import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { Rejection } from '../../rejection'
import { launchDir, privateDir, writePrivateFile } from '../../stage-launch'
import type { AgentLaunch, AgentStage } from '../agent-adapter'
import { claudeDefaultHome } from './claude-account'
import { NO_AUTO_MEMORY_SETTINGS } from './claude-command'

// What of the user's own settings a run nobody watches keeps: how Claude signs in and which model
// it runs. Not their permission rules, whose allows let a command through before Antumi is asked,
// nor their plugins, hooks or status line.
const KEPT = ['env', 'apiKeyHelper', 'awsAuthRefresh', 'awsCredentialExport', 'forceLoginMethod', 'forceLoginOrgUUID', 'model'] as const

// The run reads no settings file of its own (--setting-sources ""): the one given here is written
// to the stage's private folder, since its env may hold a key the command line would show anyone.
export async function prepareClaudeUnwatched(stage: AgentStage, launch: AgentLaunch): Promise<{ args?: string[] }> {
  if (!launch.unwatched || launch.lockdown) return {}
  const home = claudeDefaultHome({ ...process.env, ...launch.account?.env })
  const text = await readFile(path.join(home, 'settings.json'), 'utf8').catch((error: unknown) => {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return '{}'
    throw error
  })
  let own: Record<string, unknown>
  try { own = JSON.parse(text) as Record<string, unknown> }
  catch (error) { throw new Rejection('claude-settings-unreadable', `读不懂 Claude 的 settings.json，无人值守的运行不启动：${error instanceof Error ? error.message : String(error)}`) }
  const kept: Record<string, unknown> = Object.fromEntries(KEPT.filter((key) => own[key] !== undefined).map((key) => [key, own[key]]))
  const env = { ...(typeof kept.env === 'object' && kept.env ? kept.env : {}), ...(launch.nativeMemory === 'off' ? NO_AUTO_MEMORY_SETTINGS.env : {}) }
  const settings = { ...kept, ...(launch.nativeMemory === 'off' ? { autoMemoryEnabled: false } : {}), ...(Object.keys(env).length ? { env } : {}), disableAllHooks: true,
    // Nor a turn another Claude session on this machine sends it, run as the user's own.
    crossSessionInbound: 'refuse',
    // Nor auto mode, in plan mode too (useAutoModeDuringPlan is on by default): its classifier lets a
    // command run without asking, so Antumi, which holds the run to its read-only commands, is never
    // asked (checked on 2.1.293).
    useAutoModeDuringPlan: false, permissions: { disableAutoMode: 'disable' } }
  const dir = launchDir(stage)
  await privateDir(dir)
  const file = path.join(dir, 'claude-settings.json')
  await writePrivateFile(file, JSON.stringify(settings))
  return { args: ['--settings', file] }
}
