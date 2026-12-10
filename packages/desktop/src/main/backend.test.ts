import { ChildProcess, spawn } from 'node:child_process'
import { backendToStart, daemonToStart, runningCore, stopBackendForInstall as stopBackendForInstallAt } from '@antumi/protocol/node'
import { afterEach, expect, it, vi } from 'vitest'

vi.mock('node:child_process', async (original) => ({ ...await original<typeof import('node:child_process')>(), spawn: vi.fn() }))
vi.mock('node:fs', () => ({ mkdirSync: vi.fn(), openSync: () => 1 }))
vi.mock('electron', () => ({ app: { isPackaged: true, getVersion: () => '0.23.0' } }))
vi.mock('@antumi/protocol/node', () => ({
  antumiPaths: () => ({ home: 'fixture' }),
  backendToStart: vi.fn(),
  coreGone: vi.fn(),
  daemonToStart: vi.fn(),
  runningCore: vi.fn(),
  stopBackendForInstall: vi.fn()
}))
vi.mock('./login-shell-path', () => ({ loginShell: async () => ({ path: '', relative: false }) }))

afterEach(() => {
  vi.resetModules()
  vi.resetAllMocks()
  vi.useRealTimers()
})

it('restores the daemon after an install fails to stop the core', async () => {
  const { ensureBackend, stopBackendForInstall } = await import('./backend')
  vi.mocked(spawn).mockImplementation(() => new ChildProcess())
  vi.mocked(backendToStart).mockResolvedValue(['daemon', 'core'])
  vi.mocked(runningCore).mockResolvedValue({ pid: 42, port: 12345, token: 'test', protocolVersion: 1 })
  vi.mocked(stopBackendForInstallAt).mockResolvedValue({ stopped: false, blockers: null, process: 'core' })
  const restoreResourcesPath = Object.getOwnPropertyDescriptor(process, 'resourcesPath')
  Object.defineProperty(process, 'resourcesPath', { value: 'fixture', configurable: true })
  try {
    await ensureBackend()
    expect(await stopBackendForInstall()).toEqual({ stopped: false, blockers: null, process: 'core' })
    vi.mocked(daemonToStart).mockResolvedValueOnce(true).mockResolvedValueOnce(false)
    await ensureBackend()
    await ensureBackend()
    expect(vi.mocked(spawn).mock.calls.map(([, args]) => args?.[0])).toEqual([
      expect.stringMatching(/daemon\.mjs$/), expect.stringMatching(/core\.mjs$/), expect.stringMatching(/daemon\.mjs$/)
    ])
  } finally {
    if (restoreResourcesPath) Object.defineProperty(process, 'resourcesPath', restoreResourcesPath)
    else Reflect.deleteProperty(process, 'resourcesPath')
  }
})
