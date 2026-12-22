import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { launchFile } from '@antumi/protocol/node'
import { findOnPath, parseVersion } from '../../environment-check'
import type { AgentDetection } from '../agent-adapter'

const execute = promisify(execFile)

// How to start the penguin CLI without a shell. On Windows PenguinHarness writes its own
// penguin.cmd shim (an Electron binary run as Node on its CLI script); command-launch.ts reads
// that shim, refusing anything it cannot match exactly. Null when there is none on PATH.
export async function penguinCommand(args: readonly string[], env: NodeJS.ProcessEnv = process.env): Promise<{ file: string; args: string[]; env: NodeJS.ProcessEnv } | null> {
  const path = await findOnPath('penguin', env.PATH ?? '', process.platform)
  if (!path) return null
  return launchFile(path, [...args], env)
}

async function penguinVersion(path: string): Promise<string | null> {
  const launch = launchFile(path, ['--version'], process.env)
  const result = await execute(launch.file, launch.args, { env: launch.env, timeout: 10_000, maxBuffer: 1024 * 1024, windowsHide: true }).catch(() => null)
  return result ? parseVersion(`${result.stdout}\n${result.stderr}`) : null
}

// The CLI is found on PATH; whether an Agent's API is on and a key exists is reported by the
// bridge when a stage starts, with a message the user can act on.
export async function detectPenguin(pathEnv: string, platform: NodeJS.Platform): Promise<AgentDetection> {
  const path = await findOnPath('penguin', pathEnv, platform)
  if (!path) return { status: 'missing', version: null, path: null, signedIn: null }
  const version = await penguinVersion(path).catch(() => null)
  return { status: version ? 'ok' : 'unknown', version, path, signedIn: null, ...(version ? {} : { problem: 'probe-failed' as const }) }
}
