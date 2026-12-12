import { mkdir, readFile, rm, stat, symlink } from 'node:fs/promises'
import path from 'node:path'
import { parse, stringify } from 'smol-toml'
import { Rejection } from '../../rejection'
import { launchDir, privateDir, writePrivateFile } from '../../stage-launch'
import type { AgentLaunch, AgentStage } from '../agent-adapter'
import { codexDefaultHome } from './codex-account'

// What of the user's config a run nobody watches goes without. projects: which folders they trust,
// and Codex takes a trusted project's own .codex/config.toml, whose MCP servers it starts unsandboxed
// as the thread opens (checked on 0.130.0; -c projects=... does not untrust one). mcp_servers and
// hooks: commands it runs of its own, as Claude goes without the user's (--strict-mcp-config).
// approvals_reviewer: who answers its approvals; set to auto_review (the user's /approvals choice),
// its own reviewing model does, and Antumi is never asked (checked on 0.130.0, where the
// guardian_approval feature does not stop it). Left out of each profile too, which -c at the top
// does not reach (profiles are folded in below).
// notify: a program it runs after each turn, handed what the turn read and said.
const LEFT_OUT = ['projects', 'mcp_servers', 'hooks', 'approvals_reviewer', 'notify'] as const

function table(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// The config as the run would see it, with no profile left: the active one's keys (tables such as
// features key by key) over the top level's. A profile outranks every -c given at the top, so one
// left in place would turn web search or the app connectors back on.
function withoutProfiles(config: Record<string, unknown>): Record<string, unknown> {
  const { profile: name, profiles, ...rest } = config
  const active = typeof name === 'string' && table(profiles) && table(profiles[name]) ? profiles[name] : {}
  for (const [key, value] of Object.entries(active)) {
    const below = rest[key]
    rest[key] = table(value) && table(below) ? { ...below, ...value } : value
  }
  return rest
}

// Its agent roles, without the config file each may name: a sub-agent of that role runs on it
// whole, past everything left out and every -c given here.
function withoutRoleConfigs(config: Record<string, unknown>): void {
  if (!table(config.agents)) return
  for (const role of Object.values(config.agents)) {
    if (table(role)) delete role.config_file
  }
}

// Nor what of its own reaches past the machine or answers in the user's place: ChatGPT's app
// connectors (their read-only tools run unasked, 0.130.0), plugins, image generation, the browsers,
// computer use, tool suggestions, installs a skill's MCP server needs, its own hooks, and the guardian
// feature for a reviewer weighing approvals (approvals_reviewer itself is left out and pinned to the
// user). Features it does not know it passes over.
export const CODEX_UNWATCHED_OFF = [
  'apps', 'plugins', 'remote_plugin', 'image_generation', 'browser_use', 'browser_use_external', 'in_app_browser',
  'computer_use', 'tool_suggest', 'recommended_plugins', 'skill_mcp_dependency_install', 'hooks', 'guardian_approval',
  // Nor its agent tools (enable_fanout brings them back on its own): resume_agent opens any thread of the user's by id (the session index it
  // reads is theirs, linked here) and send_input writes a turn into it as the user's own, which that
  // thread, full-permission perhaps, takes up when the user goes on with it (checked on 0.130.0).
  'multi_agent', 'multi_agent_v2', 'enable_fanout',
  // And, as locked-down runs go without them, code mode and its own permission requests; goals,
  // which keep a thread going on their own (an issue's text as one went on, unasked, in the user's
  // session that resumed the thread); and the shell snapshot, which runs the user's shell rc in the
  // workspace outside the sandbox.
  'code_mode', 'request_permissions_tool', 'goals', 'shell_snapshot'
]

// Features the user may have turned on that add no tool and keep no state a later session trusts
// (0.130.0). Any other the user's config turns on is left out, so one a later Codex adds, like goals
// was, stays off here until checked.
const CODEX_UNWATCHED_KEPT = new Set([
  'enable_request_compression', 'fast_mode', 'personality', 'shell_tool', 'unified_exec', 'tool_search',
  'unavailable_dummy_tools', 'workspace_dependencies', 'tool_call_mcp_elicitation', 'terminal_resize_reflow',
  'collaboration_modes', 'sqlite', 'steer', 'tui_app_server'
])

function withKnownFeatures(config: Record<string, unknown>): void {
  if (!table(config.features)) return
  for (const [name, on] of Object.entries(config.features)) {
    if (on !== false && !CODEX_UNWATCHED_KEPT.has(name)) delete config.features[name]
  }
}

function missing(error: unknown): undefined {
  if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return
  throw error
}

// The user's config with those left out, as a home of its own for the stage. Its threads, their
// index and its database stay the user's, so a run the user takes over goes on where it was.
export async function prepareCodexUnwatched(stage: AgentStage, launch: AgentLaunch, earlier: { env?: Record<string, string>; args?: string[] }): Promise<{ env?: Record<string, string>; args?: string[] }> {
  if (!launch.unwatched || launch.lockdown) return earlier
  const source = earlier.env?.CODEX_HOME ?? launch.account?.env.CODEX_HOME ?? codexDefaultHome()
  const home = path.join(launchDir(stage), 'codex-unwatched')
  await rm(home, { recursive: true, force: true })
  await privateDir(home)
  const text = await readFile(path.join(source, 'config.toml'), 'utf8').catch(missing)
  if (text !== undefined) {
    let config: Record<string, unknown>
    // Unreadable, it may hold anything: the run does not start, rather than start with it whole.
    try { config = parse(text) as Record<string, unknown> }
    catch (error) { throw new Rejection('codex-config-unreadable', `读不懂 Codex 的 config.toml，无人值守的运行不启动：${error instanceof Error ? error.message : String(error)}`) }
    config = withoutProfiles(config)
    for (const key of LEFT_OUT) delete config[key]
    withoutRoleConfigs(config)
    withKnownFeatures(config)
    await writePrivateFile(path.join(home, 'config.toml'), stringify(config))
  }
  for (const name of ['AGENTS.md', 'AGENTS.override.md']) {
    const instructions = await readFile(path.join(source, name), 'utf8').catch(missing)
    if (instructions !== undefined) await writePrivateFile(path.join(home, name), instructions)
  }
  const links = ['sessions', 'archived_sessions', 'session_index.jsonl', ...(launch.provider ? [] : ['auth.json', 'auth.lock'])]
  for (const name of links) {
    const target = path.join(source, name)
    const kind = name.includes('.') ? 'file' : 'dir'
    if (kind === 'dir') await mkdir(target, { recursive: true, mode: 0o700 })
    else if (!(await stat(target).catch(missing))?.isFile()) continue
    await symlink(target, path.join(home, name), kind === 'dir' && process.platform === 'win32' ? 'junction' : kind).catch((error: unknown) => {
      if (process.platform === 'win32' && error instanceof Error && 'code' in error && error.code === 'EPERM') {
        throw new Rejection('codex-unwatched-link', '无人值守的 Codex 无法链接登录凭据。请启用 Windows 开发人员模式，或使用已配置的模型服务商。')
      }
      throw error
    })
  }
  // Its database and logs stay where they were: the history home's (whose -c args say so) or the user's.
  return {
    env: { ...earlier.env, CODEX_HOME: home, CODEX_SQLITE_HOME: earlier.env?.CODEX_SQLITE_HOME ?? source },
    // No web search either: a query is a way out for what it read.
    args: [...(earlier.args ?? ['-c', `sqlite_home=${JSON.stringify(source)}`, '-c', `log_dir=${JSON.stringify(path.join(source, 'log'))}`]), '-c', 'web_search="disabled"', '-c', 'approvals_reviewer="user"',
      ...CODEX_UNWATCHED_OFF.flatMap((feature) => ['-c', `features.${feature}=false`])]
  }
}
