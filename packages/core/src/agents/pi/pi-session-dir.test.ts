import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { piSessionDir, piSessionsRoot } from './pi-transcripts'

describe('piSessionDir', () => {
  const roots: string[] = []
  afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }) })

  it('is Pi\'s own default for the folder, as getDefaultSessionDir names it', () => {
    expect(piSessionDir('/Users/a/work/app', {}, '/h')).toBe(path.join('/h', '.pi', 'agent', 'sessions', '--Users-a-work-app--'))
    expect(piSessionDir('C:\\work\\app', {}, '/h')).toBe(path.join('/h', '.pi', 'agent', 'sessions', '--C--work-app--'))
    expect(piSessionDir('/w', { PI_CODING_AGENT_DIR: '/agent' }, '/h')).toBe(path.join('/agent', 'sessions', '--w--'))
  })

  it('follows the user\'s own choice, never a project\'s', () => {
    const home = mkdtempSync(path.join(os.tmpdir(), 'antumi-pi-sessions-'))
    roots.push(home)
    expect(piSessionDir('/w', { PI_CODING_AGENT_SESSION_DIR: '~/s' }, home)).toBe(path.join(home, 's'))
    mkdirSync(path.join(home, '.pi', 'agent'), { recursive: true })
    writeFileSync(path.join(home, '.pi', 'agent', 'settings.json'), JSON.stringify({ sessionDir: '/mine' }))
    expect(piSessionDir('/w', {}, home)).toBe('/mine')
    expect(piSessionsRoot({}, home)).toBe('/mine')
    // A workspace's own .pi/settings.json is not read.
    const workspace = path.join(home, 'w')
    mkdirSync(path.join(workspace, '.pi'), { recursive: true })
    writeFileSync(path.join(workspace, '.pi', 'settings.json'), JSON.stringify({ sessionDir: '/elsewhere' }))
    expect(piSessionDir(workspace, {}, home)).toBe('/mine')
  })
})
