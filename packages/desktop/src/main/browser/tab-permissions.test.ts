import { describe, expect, it } from 'vitest'
import type { WebContents } from 'electron'
import { askingOnce, tabPermissionAllowed, tabPermissionAskable } from './tab-permissions'

describe('tabPermissionAllowed', () => {
  it('lets a top frame go full screen and write the clipboard', () => {
    expect(tabPermissionAllowed('fullscreen', true)).toBe(true)
    expect(tabPermissionAllowed('clipboard-sanitized-write', true)).toBe(true)
  })

  it('grants devices, location, notifications and other apps to nobody unasked, nor anything to a frame', () => {
    for (const permission of ['media', 'geolocation', 'notifications', 'openExternal', 'clipboard-read', 'midi', 'hid', 'serial', 'usb']) {
      expect(tabPermissionAllowed(permission, true), permission).toBe(false)
    }
    expect(tabPermissionAllowed('fullscreen', false)).toBe(false)
  })
})

describe('tabPermissionAskable', () => {
  it('asks about what Chrome asks about, from the top frame', () => {
    for (const permission of ['media', 'geolocation', 'notifications', 'openExternal', 'clipboard-read', 'display-capture']) {
      expect(tabPermissionAskable(permission, true), permission).toBe(true)
      expect(tabPermissionAskable(permission, false), permission).toBe(false)
    }
  })

  it('lets a frame ask for its own storage, a sign-in embedded in the page', () => {
    expect(tabPermissionAskable('storage-access', false)).toBe(true)
  })

  it('never asks about device access Chrome keeps behind its own pickers', () => {
    for (const permission of ['hid', 'serial', 'usb', 'midiSysex', 'unknown']) expect(tabPermissionAskable(permission, true), permission).toBe(false)
  })
})

describe('askingOnce', () => {
  const contents = {} as WebContents
  const request = (origin: string, permission = 'media', more: { externalURL?: string; mediaTypes?: string[] } = {}) => ({ origin, permission, ...more })

  it('asks once for the same request, and not again for the site once blocked', async () => {
    const answers: ((allowed: boolean) => void)[] = []
    const ask = askingOnce(() => new Promise<boolean>((resolve) => answers.push(resolve)))
    const first = ask(contents, request('https://a.test'))
    const second = ask(contents, request('https://a.test'))
    const other = ask(contents, request('https://a.test', 'geolocation'))
    expect(answers).toHaveLength(2)
    answers[0]!(false)
    answers[1]!(true)
    expect(await first).toBe(false)
    expect(await second).toBe(false)
    expect(await other).toBe(true)
    expect(await ask(contents, request('https://a.test', 'media', { mediaTypes: ['video'] }))).toBe(false)
    expect(await ask(contents, request('https://a.test', 'geolocation'))).toBe(true)
    expect(answers).toHaveLength(2)
  })

  it('never lets one Allow answer for an app or a device the question did not name', async () => {
    const asked: (string | undefined)[] = []
    const ask = askingOnce(async (_contents, each) => { asked.push(each.externalURL ?? each.mediaTypes?.join(',')); return true })
    await Promise.all([
      ask(contents, request('https://a.test', 'openExternal', { externalURL: 'zoommtg://join' })),
      ask(contents, request('https://a.test', 'openExternal', { externalURL: 'evil://x' })),
      ask(contents, request('https://a.test', 'media', { mediaTypes: ['audio'] })),
      ask(contents, request('https://a.test', 'media', { mediaTypes: ['video'] }))
    ])
    expect(asked).toEqual(['zoommtg://join', 'evil://x', 'audio', 'video'])
    await ask(contents, request('https://a.test', 'openExternal', { externalURL: 'zoommtg://join' }))
    expect(asked).toHaveLength(4)
  })

  it('takes a failed question as a block', async () => {
    const broken = askingOnce(() => Promise.reject(new Error('no window')))
    expect(await broken(contents, request('https://a.test'))).toBe(false)
  })
})
