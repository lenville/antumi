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
    expect(answers).toHaveLength(1)
    answers[0]!(false)
    expect(await first).toBe(false)
    expect(await second).toBe(false)
    expect(await ask(contents, request('https://a.test', 'media', { mediaTypes: ['video'] }))).toBe(false)
    const other = ask(contents, request('https://a.test', 'geolocation'))
    answers[1]!(true)
    expect(await other).toBe(true)
    expect(await ask(contents, request('https://a.test', 'geolocation'))).toBe(true)
    expect(answers).toHaveLength(2)
  })

  it('never lets one Allow answer for an app or a device the question did not name', async () => {
    const asked: (string | undefined)[] = []
    const ask = askingOnce(async (_contents, each) => { asked.push(each.externalURL ?? each.mediaTypes?.join(',')); return true })
    expect(await ask(contents, request('https://a.test', 'openExternal', { externalURL: 'zoommtg://join' }))).toBe(true)
    expect(await ask(contents, request('https://a.test', 'openExternal', { externalURL: 'evil://x' }))).toBe(true)
    expect(await ask(contents, request('https://a.test', 'media', { mediaTypes: ['audio'] }))).toBe(true)
    expect(asked).toEqual(['zoommtg://join', 'evil://x', 'audio'])
    expect(await ask(contents, request('https://a.test', 'openExternal', { externalURL: 'zoommtg://join' }))).toBe(true)
    expect(asked).toHaveLength(3)
  })

  it('keeps a site to one open question and a few a minute, however it is answered', async () => {
    let time = 0
    const asked: string[] = []
    const answers: ((allowed: boolean) => void)[] = []
    const ask = askingOnce((_contents, each) => { asked.push(each.externalURL ?? ''); return new Promise<boolean>((resolve) => answers.push(resolve)) }, () => time)
    const link = (n: number) => request('https://a.test', 'openExternal', { externalURL: `app://${n}` })
    const first = ask(contents, link(1))
    // Another while the first waits is refused unasked, and asked about later.
    expect(await ask(contents, link(2))).toBe(false)
    answers[0]!(true)
    expect(await first).toBe(true)
    for (const n of [2, 3]) {
      const each = ask(contents, link(n))
      answers.at(-1)!(true)
      expect(await each).toBe(true)
    }
    expect(await ask(contents, link(4))).toBe(false)
    expect(asked).toEqual(['app://1', 'app://2', 'app://3'])
    // Another site is its own; the minute over, the first may ask again.
    const elsewhere = ask(contents, request('https://b.test', 'openExternal', { externalURL: 'app://4' }))
    answers.at(-1)!(true)
    expect(await elsewhere).toBe(true)
    time = 60_000
    const later = ask(contents, link(4))
    answers.at(-1)!(true)
    expect(await later).toBe(true)
  })

  it('takes a failed question as a block', async () => {
    const broken = askingOnce(() => Promise.reject(new Error('no window')))
    expect(await broken(contents, request('https://a.test'))).toBe(false)
  })
})
