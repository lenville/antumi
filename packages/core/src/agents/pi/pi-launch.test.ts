import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AgentLaunch, AgentStage } from '../agent-adapter'

const { requirePi } = vi.hoisted(() => ({ requirePi: vi.fn(async (_options?: { minVersion?: string }) => '/usr/local/bin/pi') }))
vi.mock('./pi-cli', () => ({ PI_MIN_VERSION: '0.99.0', piCompatible: vi.fn(), requirePi, detectPi: vi.fn(), piCatalog: vi.fn(), piInstallation: vi.fn() }))

const { pi } = await import('./pi-adapter')
const { PI_LOCKDOWN_MIN_VERSION } = await import('./pi-lockdown')

describe('pi launch', () => {
  const roots: string[] = []
  afterEach(async () => {
    requirePi.mockClear()
    await Promise.all(roots.splice(0).map((root) => fs.rm(root, { recursive: true, force: true })))
  })

  async function prepare(launch: Partial<AgentLaunch>) {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'antumi-pi-launch-'))
    roots.push(root)
    const stage: AgentStage = { sessionsRoot: root, conversationId: 'c', stageId: 's', planOnly: true }
    const request = { providerSessionId: null, resume: false, handoffPath: null, extraProjects: [], cwd: root, ...launch } as AgentLaunch
    return pi.launch!.prepare(stage, undefined, request)
  }

  it('starts an unattended run only on the Pi its flags were checked on', async () => {
    // An older Pi takes builtin:mcp for a path in the workspace, and loads what a PR commits there.
    const prepared = await prepare({ unwatched: true })
    expect(requirePi).toHaveBeenCalledWith({ minVersion: PI_LOCKDOWN_MIN_VERSION })
    expect(prepared.args).toEqual(expect.arrayContaining(['--no-extensions', '--extension', 'builtin:mcp', '--no-approve', '--offline']))
  })

  it('leaves a watched run on the Pi it took before', async () => {
    const prepared = await prepare({})
    expect(requirePi).toHaveBeenCalledWith({})
    expect(prepared.args).not.toContain('builtin:mcp')
  })
})
