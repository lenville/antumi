import { realpathSync } from 'node:fs'
import path from 'node:path'
import { DSH_CONFIG_ENV, DSH_MODE_ENV, DshRuntimeConfig, DshMode, READ_ONLY_COMMAND_SOURCE } from '@antumi/protocol'
import type { SandboxExecutionPolicy } from '@deepseek-ai/dsh-sandbox'

export function runtimeConfig(): DshRuntimeConfig {
  return DshRuntimeConfig.parse(JSON.parse(process.env[DSH_CONFIG_ENV] ?? '{}'))
}

export function canonical(file: string): string {
  const absolute = path.resolve(file)
  try { return realpathSync(absolute) } catch (error) {
    if (!(error instanceof Error) || !('code' in error) || error.code !== 'ENOENT') throw error
    const parent = path.dirname(absolute)
    if (parent === absolute) throw error
    return path.join(canonical(parent), path.basename(absolute))
  }
}

export function inside(file: string, root: string): boolean {
  const relative = path.relative(root, file)
  return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative))
}

export function modes(config: DshRuntimeConfig): DshMode[] {
  if (config.lock) return [config.lock]
  return ['ask', 'acceptEdits', 'plan', 'readOnly', ...(config.allowBypass && !config.noEdit.length ? ['bypass' as const] : [])]
}

export function operationPolicy(policy: SandboxExecutionPolicy, target: string, config: DshRuntimeConfig, shell = false): SandboxExecutionPolicy {
  const file = canonical(target)
  const mode = DshMode.safeParse(process.env[DSH_MODE_ENV]).data ?? config.mode
  if (config.lock || mode === 'plan' || mode === 'readOnly' || policy.mode === 'read-only') return { ...policy, mode: 'read-only' }
  if (mode === 'acceptEdits' && policy.mode === 'danger-full-access') throw new Error('Antumi: automatic mode cannot widen permissions')
  const protectedRoots = config.noEdit.map(canonical)
  if (protectedRoots.some((root) => inside(file, root))) throw new Error(`Antumi: read-only folder: ${target}`)
  if (policy.mode === 'danger-full-access') {
    if (shell && protectedRoots.length) throw new Error('Antumi: unrestricted commands cannot protect read-only folders')
    return policy
  }
  const roots = [process.cwd(), ...config.workDirs].map(canonical).sort((a, b) => b.length - a.length)
  const root = roots.find((entry) => inside(file, entry))
  if (!root) throw new Error(`Antumi: path is outside this conversation's projects: ${target}`)
  if (shell && protectedRoots.some((entry) => inside(entry, root))) throw new Error('Antumi: this command workspace contains a read-only folder')
  return { ...policy, workspaceRoot: root }
}

const READ_TOOLS = new Set(['read', 'read_image', 'grep', 'glob', 'ls', 'web_search', 'web_fetch', 'ask_user_question', 'exit_plan_mode', 'get_working_directory', 'set_working_directory', 'job_output', 'job_list'])
// Nobody watching, a command runs where the run started and nowhere else: a folder a project checks in
// may be shaped as a bare repository, whose config has git run programs (as core holds item.cwd).
const MOVING_TOOLS = new Set(['set_working_directory'])
const WEB_TOOLS = new Set(['web_search', 'web_fetch'])
// The commands every agent may run where it only reads: the whitelist Antumi holds them all to
// (rg --pre runs a program, tree -o and git diff --output write a file, whatever the first word).
const readOnlyCommand = new Function(`${READ_ONLY_COMMAND_SOURCE}\nreturn readOnlyCommand`)() as (command: string) => boolean

export function toolRefusal(mode: DshMode, name: string, args: unknown, config: DshRuntimeConfig): string | undefined {
  const input = typeof args === 'object' && args !== null ? args : {}
  if ((config.lock || mode === 'plan' || mode === 'readOnly') && 'sandbox_permissions' in input && input.sandbox_permissions !== undefined && input.sandbox_permissions !== 'read-only') return 'Antumi: this stage cannot widen its read-only policy'
  if (mode !== 'plan' && mode !== 'readOnly') return undefined
  if (config.unwatched && (WEB_TOOLS.has(name) || MOVING_TOOLS.has(name))) return `Antumi: ${name} is unavailable in a run nobody watches`
  if (READ_TOOLS.has(name) || config.readTools.includes(name)) return undefined
  if (name === 'bash' || name === 'pwsh') {
    const command = 'command' in input && typeof input.command === 'string' ? input.command : ''
    const elsewhere = 'workdir' in input && input.workdir !== undefined && input.workdir !== null && input.workdir !== ''
    if (config.unwatched && elsewhere) return 'Antumi: a command in a run nobody watches runs where the run started, with no workdir'
    if (readOnlyCommand(command)) return undefined
    return 'Antumi: only reading commands (a whitelist of tools and their options) run in this mode'
  }
  return `Antumi: ${name} is unavailable in ${mode} mode`
}

// The git config its environment gives, whole: dsh drops from its commands' environment every name
// with KEY in it, GIT_CONFIG_KEY_0 too, and git then fails on the count left without its key (so
// read-only runs lose git, and safe.bareRepository, which Antumi sets there, with it).
export function gitConfigEnv(env: NodeJS.ProcessEnv): Record<string, string> {
  const count = /^\d+$/.test(env.GIT_CONFIG_COUNT ?? '') ? Number(env.GIT_CONFIG_COUNT) : 0
  const given: Record<string, string> = {}
  for (let index = 0; index < count; index++) {
    const key = env[`GIT_CONFIG_KEY_${index}`]
    const value = env[`GIT_CONFIG_VALUE_${index}`]
    if (key === undefined || value === undefined) return {}
    given[`GIT_CONFIG_KEY_${index}`] = key
    given[`GIT_CONFIG_VALUE_${index}`] = value
  }
  return count ? { GIT_CONFIG_COUNT: String(count), ...given } : {}
}
