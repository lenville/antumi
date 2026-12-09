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
  const request = (origin: string, permission = 'media') => ({ origin, permission })

  it('asks once for requests that come while a question waits, and not again once blocked', async () => {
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
    expect(await ask(contents, request('https://a.test'))).toBe(false)
    expect(answers).toHaveLength(2)
  })

  it('asks again after an allow, and takes a failed question as a block', async () => {
    let asked = 0
    const allow = askingOnce(async () => { asked++; return true })
    expect(await allow(contents, request('https://a.test'))).toBe(true)
    expect(await allow(contents, request('https://a.test'))).toBe(true)
    expect(asked).toBe(2)
    const broken = askingOnce(() => Promise.reject(new Error('no window')))
    expect(await broken(contents, request('https://a.test'))).toBe(false)
  })
})
