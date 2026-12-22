import { describe, expect, it } from 'vitest'
import type { Session, WebContents } from 'electron'
import { askingOnce, guardTabPermissions, tabPermissionAllowed, tabPermissionAskable, type TabPermissionRequest } from './tab-permissions'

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
    // A popup's title bar is what says whose page it is.
    expect(tabPermissionAllowed('fullscreen', true, true)).toBe(false)
    expect(tabPermissionAllowed('clipboard-sanitized-write', true, true)).toBe(true)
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
  const tab = (id: number) => {
    const destroyed: (() => void)[] = []
    return { contents: { id, once: (_event: string, listener: () => void) => destroyed.push(listener) } as unknown as WebContents, close: () => destroyed.forEach((listener) => listener()) }
  }
  const { contents } = tab(1)
  const request = (origin: string, permission = 'media', more: { externalURL?: string; mediaTypes?: string[] } = {}) => ({ origin, permission, mediaTypes: ['audio'], ...more })
  const tick = () => new Promise((resolve) => setTimeout(resolve, 0))
  // Each question as it is asked, answered by the test.
  const asking = (now?: () => number) => {
    const asked: { request: TabPermissionRequest; answer: (allowed: boolean) => void }[] = []
    const ask = askingOnce((_contents, each) => new Promise<boolean>((resolve) => asked.push({ request: each, answer: resolve })), now)
    return { ask, asked }
  }

  it('asks once for the same request, and not again for the site once blocked', async () => {
    const { ask, asked } = asking()
    const first = ask(contents, request('https://a.test'))
    const second = ask(contents, request('https://a.test'))
    await tick()
    expect(asked).toHaveLength(1)
    asked[0]!.answer(false)
    expect(await first).toBe(false)
    expect(await second).toBe(false)
    expect(await ask(contents, request('https://a.test', 'media', { mediaTypes: ['video'] }))).toBe(false)
    const other = ask(contents, request('https://a.test', 'geolocation'))
    await tick()
    asked[1]!.answer(true)
    expect(await other).toBe(true)
    expect(await ask(contents, request('https://a.test', 'geolocation'))).toBe(true)
    expect(asked).toHaveLength(2)
  })

  it('never lets one Allow answer for an app or a device the question did not name', async () => {
    const asked: (string | undefined)[] = []
    const ask = askingOnce(async (_contents, each) => { asked.push(each.externalURL ?? each.mediaTypes?.join(',')); return true })
    expect(await ask(contents, request('https://a.test', 'openExternal', { externalURL: 'zoommtg://join' }))).toBe(true)
    expect(await ask(contents, request('https://a.test', 'openExternal', { externalURL: 'evil://x' }))).toBe(true)
    expect(await ask(contents, request('https://a.test', 'media', { mediaTypes: ['audio', 'video'] }))).toBe(true)
    expect(asked).toEqual(['zoommtg://join', 'evil://x', 'audio,video'])
    expect(await ask(contents, request('https://a.test', 'openExternal', { externalURL: 'zoommtg://join' }))).toBe(true)
    expect(asked).toHaveLength(3)
  })

  it('shows a tab one question at a time, the next waiting for it, and a few a minute whichever site asks', async () => {
    let time = 0
    const { ask, asked } = asking(() => time)
    // Each from a subdomain of its own, as a page can make any number of.
    const link = (n: number) => request(`https://s${n}.a.test`, 'openExternal', { externalURL: `app://${n}` })
    const first = ask(contents, link(1))
    const second = ask(contents, link(2))
    await tick()
    expect(asked).toHaveLength(1)
    asked[0]!.answer(true)
    expect(await first).toBe(true)
    await tick()
    asked[1]!.answer(true)
    expect(await second).toBe(true)
    const third = ask(contents, link(3))
    await tick()
    asked[2]!.answer(true)
    expect(await third).toBe(true)
    expect(await ask(contents, link(4))).toBe(false)
    expect(asked.map((each) => each.request.externalURL)).toEqual(['app://1', 'app://2', 'app://3'])
    // Only a few wait: the rest are refused unasked.
    const waiting = [5, 6, 7, 8].map((n) => ask(tab(2).contents, link(n)))
    expect(await waiting[3]).toBe(false)
    // The minute over, the refused one may ask again.
    time = 60_000
    const later = ask(contents, link(4))
    await tick()
    asked.at(-1)!.answer(true)
    expect(await later).toBe(true)
  })

  it('keeps all tabs together to a few questions a minute, as a page opening windows would make many', async () => {
    const ask = askingOnce(async () => true, () => 0)
    const answers = await Promise.all(Array.from({ length: 12 }, (_, n) => ask(tab(10 + n).contents, request('https://a.test'))))
    expect(answers.filter(Boolean)).toHaveLength(10)
  })

  it('keeps answers only while the tab is open, and in that tab', async () => {
    const { ask, asked } = asking()
    const one = tab(3)
    const allowed = ask(one.contents, request('https://a.test'))
    await tick()
    asked[0]!.answer(true)
    expect(await allowed).toBe(true)
    expect(await ask(one.contents, request('https://a.test'))).toBe(true)
    const elsewhere = ask(tab(4).contents, request('https://a.test'))
    await tick()
    expect(asked).toHaveLength(2)
    asked[1]!.answer(false)
    expect(await elsewhere).toBe(false)
    one.close()
    void ask(one.contents, request('https://a.test'))
    await tick()
    expect(asked).toHaveLength(3)
  })

  it('asks each time where the request names more than the dialog shows, and never for a page with no origin', async () => {
    const { ask, asked } = asking()
    for (const _ of [1, 2]) {
      const each = ask(contents, request('https://a.test', 'fileSystem'))
      await tick()
      asked.at(-1)!.answer(true)
      expect(await each).toBe(true)
    }
    expect(asked).toHaveLength(2)
    for (const origin of ['null', '', 'file://', 'data:text/html,x']) expect(await ask(contents, request(origin)), origin).toBe(false)
    expect(asked).toHaveLength(2)
  })

  it('takes a failed question as a block', async () => {
    const broken = askingOnce(() => Promise.reject(new Error('no window')))
    expect(await broken(contents, request('https://a.test'))).toBe(false)
  })
})

describe('guardTabPermissions', () => {
  it('never asks about media that names no camera or microphone: a page capturing the screen', async () => {
    let handler: (contents: WebContents, permission: string, callback: (allowed: boolean) => void, details: Record<string, unknown>) => void = () => {}
    const tabSession = { setPermissionCheckHandler: () => {}, setPermissionRequestHandler: (each: typeof handler) => { handler = each } } as unknown as Session
    const asked: string[] = []
    guardTabPermissions(tabSession, () => false, async (_contents, request) => { asked.push(request.mediaTypes?.join(',') ?? ''); return true })
    const answer = (details: Record<string, unknown>) => new Promise<boolean>((resolve) => handler({ id: 1, getURL: () => 'https://a.test/' } as unknown as WebContents, 'media', resolve, { isMainFrame: true, requestingUrl: 'https://a.test/', ...details }))
    expect(await answer({ mediaTypes: [] })).toBe(false)
    expect(await answer({})).toBe(false)
    expect(await answer({ mediaTypes: ['video', 'desktop'] })).toBe(false)
    expect(await answer({ mediaTypes: ['video'] })).toBe(true)
    expect(asked).toEqual(['video'])
  })
})
