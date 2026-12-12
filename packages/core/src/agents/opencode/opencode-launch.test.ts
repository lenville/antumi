import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AgentLaunch, AgentStage } from '../agent-adapter'

vi.mock('./opencode-cli', () => ({
  requireOpenCode: async () => '/usr/local/bin/opencode', detectOpenCode: vi.fn(), opencodeCatalog: vi.fn(),
  opencodeCompatible: () => true, opencodeInstallation: vi.fn()
}))

const { opencode } = await import('./opencode-adapter')

describe('OpenCode launch', () => {
  const roots: string[] = []
  afterEach(async () => { await Promise.all(roots.splice(0).map((root) => fs.rm(root, { recursive: true, force: true }))) })

  async function prepare(launch: Partial<AgentLaunch>) {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'antumi-opencode-launch-'))
    roots.push(root)
    const stage: AgentStage = { sessionsRoot: root, conversationId: 'c', stageId: 's', planOnly: true }
    const request = { providerSessionId: null, resume: false, handoffPath: null, extraProjects: [], ...launch } as AgentLaunch
    return { root, prepared: await opencode.launch!.prepare(stage, undefined, request) }
  }

  it('starts unattended runs outside the workspace, whose tsconfig.json it would read', async () => {
    const { root, prepared } = await prepare({ unwatched: true, readOnly: { dirs: ['/w'] } })
    expect(prepared.processCwd).toBeTruthy()
    expect(path.relative(root, prepared.processCwd!).startsWith('..')).toBe(false)
    expect((await fs.stat(prepared.processCwd!)).isDirectory()).toBe(true)
  })

  it('leaves watched runs in the workspace', async () => {
    expect((await prepare({ readOnly: { dirs: ['/w'] } })).prepared.processCwd).toBeUndefined()
  })
})
