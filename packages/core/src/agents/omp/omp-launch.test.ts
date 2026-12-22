import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AgentLaunch, AgentStage } from '../agent-adapter'

vi.mock('./omp-cli', () => ({ requireOmp: async () => '/usr/local/bin/omp', detectOmp: vi.fn(), ompCatalog: vi.fn(), ompCatalogConfigFiles: vi.fn(), ompInstallation: vi.fn() }))

const { omp } = await import('./omp-adapter')

describe('omp launch', () => {
  const roots: string[] = []
  afterEach(async () => { await Promise.all(roots.splice(0).map((root) => fs.rm(root, { recursive: true, force: true }))) })

  async function prepare(launch: Partial<AgentLaunch>) {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'antumi-omp-launch-'))
    roots.push(root)
    const stage: AgentStage = { sessionsRoot: root, conversationId: 'c', stageId: 's', planOnly: true }
    const request = { providerSessionId: null, resume: false, handoffPath: null, extraProjects: [], ...launch } as AgentLaunch
    return { root, prepared: await omp.launch!.prepare(stage, undefined, request) }
  }

  it('starts unattended runs outside the workspace, with no Python', async () => {
    // Its process starts where the workspace's .env, which omp loads into its own environment, is not.
    const { root, prepared } = await prepare({ unwatched: true, readOnly: { dirs: ['/w'] } })
    expect(prepared.processCwd).toBeTruthy()
    expect(path.relative(root, prepared.processCwd!).startsWith('..')).toBe(false)
    expect((await fs.stat(prepared.processCwd!)).isDirectory()).toBe(true)
    expect(prepared.env).toMatchObject({ PI_PY: '0', PI_PYTHON_SKIP_CHECK: '1', PI_DISABLE_UUTILS_BUILTINS: '1' })
  })

  it('leaves watched runs in the workspace, as they trust the project', async () => {
    const { prepared } = await prepare({ readOnly: { dirs: ['/w'] } })
    expect(prepared.processCwd).toBeUndefined()
    expect(prepared.env?.PI_PY).toBeUndefined()
  })
})
