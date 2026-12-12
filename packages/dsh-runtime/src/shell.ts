import { SandboxBashExecutor } from '@deepseek-ai/dsh-bash-sandbox'
import type { ShellExecSpec, ShellExecution } from '@deepseek-ai/dsh-shell'
import type {} from '@deepseek-ai/dsh-sandbox-policy'
import { DSH_CONFIG_ENV, DSH_PROVIDER_KEY_ENV } from '@antumi/protocol'
import { operationPolicy, runtimeConfig } from './policy'

export default class AntumiShell extends SandboxBashExecutor {
  private readonly antumi = runtimeConfig()

  override execute(spec: ShellExecSpec): Promise<ShellExecution> {
    const policy = operationPolicy(spec.sandboxPolicy ?? this.ctx.sandboxPolicy.resolve(), spec.workdir, this.antumi, true)
    return super.execute({ ...spec, sandboxPolicy: policy, env: { ...gitConfigEnv(process.env), ...spec.env, [DSH_PROVIDER_KEY_ENV]: '', [DSH_CONFIG_ENV]: '' } })
  }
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
