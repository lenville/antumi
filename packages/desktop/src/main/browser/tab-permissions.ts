import type { Session, WebContents } from 'electron'
import { pageLookedUp, pageMayAsk } from './endless-page'

// What a page in a built-in browser tab may have without asking: going full screen and writing to
// the clipboard, from its top frame. Electron grants every request a session has no handler for,
// so without this a page an agent opened, or a frame inside it, could turn on the camera or the
// microphone the user once allowed Antumi for voice input, read the location, or launch another
// app through its URL scheme, and nobody would be asked.
const TAB_PERMISSIONS = new Set(['fullscreen', 'clipboard-sanitized-write'])
// What the user is asked about, as Chrome asks, in a tab they opened themselves. A frame may ask
// only for its own storage (a sign-in embedded in the page); the rest only a top frame asks for.
const ASKED = new Set(['media', 'geolocation', 'notifications', 'openExternal', 'clipboard-read', 'display-capture', 'fileSystem', 'pointerLock'])
const ASKED_BY_FRAMES = new Set(['storage-access', 'top-level-storage-access'])

// A page in a window of its own may not go full screen: the title bar saying whose it is would go.
export function tabPermissionAllowed(permission: string, isMainFrame: boolean, inPopup = false): boolean {
  return isMainFrame && TAB_PERMISSIONS.has(permission) && !(inPopup && permission === 'fullscreen')
}

export function tabPermissionAskable(permission: string, isMainFrame: boolean): boolean {
  return ASKED_BY_FRAMES.has(permission) || (isMainFrame && ASKED.has(permission))
}

export type TabPermissionRequest = { origin: string; permission: string; externalURL?: string; mediaTypes?: readonly string[] }
// Asks the user, or answers no at once: only for a tab the user opened and has not shared with an
// agent, never an agent's own; a page the agent took a shared tab to could ask in the user's name.
// A shared tab's refusal is shown under the page, with a way to stop sharing.
export type TabPermissionAsk = (contents: WebContents, request: TabPermissionRequest) => Promise<boolean>

function originOf(url: string | undefined, contents: WebContents): string {
  try {
    return new URL(url || contents.getURL()).origin
  } catch {
    return ''
  }
}

// How many questions one tab may raise in a minute, how many all tabs together may, how many may
// wait behind the one shown, and how long that minute is.
const QUESTIONS_PER_TAB = 3
const QUESTIONS_IN_ALL = 10
const WAITING_PER_TAB = 3
const QUESTION_WINDOW_MS = 60_000
// What a request names beyond what the dialog shows (the file or folder, the site a frame is
// embedded in): asked each time, never answered from an earlier answer.
const ASKED_EACH_TIME = new Set(['fileSystem', 'storage-access', 'top-level-storage-access'])

type TabQuestions = { answers: Map<string, Promise<boolean>>; blocked: Set<string>; queue: Promise<unknown>; waiting: number; asked: number[] }

// Each request asked once in a tab: the same request (same site, permission, app link and devices)
// is answered as it was, for as long as the tab is open, so closing it takes every answer back. A
// request that differs is asked about on its own, so one Allow never answers for an app or a device
// the dialog did not name. A page cannot pile dialogs up, whichever of its sites asks: a tab shows
// one question at a time, a few more waiting behind it, and a few a minute, as all tabs together
// do; the rest are refused unasked (and asked again later). A block covers the site's later
// requests for that permission in the tab. A page with no origin of its own (file:, data:, a
// sandboxed frame) shares "null" with every other such page, so it is never asked for.
export function askingOnce(ask: TabPermissionAsk, now: () => number = Date.now): TabPermissionAsk {
  const tabs = new Map<number, TabQuestions>()
  let all: number[] = []
  const questionsOf = (contents: WebContents): TabQuestions => {
    const known = tabs.get(contents.id)
    if (known) return known
    const created: TabQuestions = { answers: new Map(), blocked: new Set(), queue: Promise.resolve(), waiting: 0, asked: [] }
    tabs.set(contents.id, created)
    contents.once('destroyed', () => tabs.delete(contents.id))
    return created
  }
  return (contents, request) => {
    if (!/^https?:\/\//.test(request.origin)) return Promise.resolve(false)
    const tab = questionsOf(contents)
    const site = `${request.origin}\n${request.permission}`
    if (tab.blocked.has(site)) return Promise.resolve(false)
    const key = `${site}\n${request.externalURL ?? ''}\n${[...request.mediaTypes ?? []].sort().join(',')}`
    const remembered = !ASKED_EACH_TIME.has(request.permission)
    const known = remembered ? tab.answers.get(key) : undefined
    if (known) return known
    if (tab.waiting >= WAITING_PER_TAB) return Promise.resolve(false)
    tab.waiting++
    const answer = tab.queue.then(() => {
      if (tab.blocked.has(site)) return false
      const at = now()
      const recent = (time: number) => at - time < QUESTION_WINDOW_MS
      tab.asked = tab.asked.filter(recent)
      all = all.filter(recent)
      if (tab.asked.length >= QUESTIONS_PER_TAB || all.length >= QUESTIONS_IN_ALL) {
        tab.answers.delete(key)
        return false
      }
      tab.asked.push(at)
      all.push(at)
      return ask(contents, request).catch(() => false).then((allowed) => {
        if (!allowed) tab.blocked.add(site)
        return allowed
      })
    }).finally(() => { tab.waiting-- })
    tab.queue = answer.catch(() => {})
    if (remembered) tab.answers.set(key, answer)
    return answer
  }
}

// A request for the camera or the microphone names them; one that names neither, or more, is for
// the screen or the system's sound (getUserMedia with chromeMediaSource: 'desktop'), which the
// dialog would show as the camera. Checked on Electron 44: the screen alone, getDisplayMedia
// included, comes with mediaTypes [], and the microphone with the screen or a tab in one request
// never comes here, as Chromium ends the page's renderer for it.
function devicesNamed(request: TabPermissionRequest): boolean {
  if (request.permission !== 'media') return true
  const types = request.mediaTypes ?? []
  return types.length > 0 && types.every((type) => type === 'audio' || type === 'video')
}

// For the tabs' own partition and each plugin's (which asks nobody). isPopup: whether a page is in a
// window a page opened.
export function guardTabPermissions(tabSession: Session, isPopup: (contents: WebContents) => boolean, ask: TabPermissionAsk | null = null): void {
  tabSession.setPermissionCheckHandler((contents, permission, _origin, details) => {
    pageLookedUp(contents)
    return tabPermissionAllowed(permission, details?.isMainFrame !== false, contents !== null && isPopup(contents))
  })
  tabSession.setPermissionRequestHandler((contents, permission, callback, details) => {
    if (!pageMayAsk(contents, permission)) return callback(false)
    const isMainFrame = details.isMainFrame !== false
    if (tabPermissionAllowed(permission, isMainFrame, isPopup(contents))) return callback(true)
    if (!ask || !tabPermissionAskable(permission, isMainFrame)) return callback(false)
    const request: TabPermissionRequest = {
      origin: originOf(details.requestingUrl, contents),
      permission,
      ...('externalURL' in details && typeof details.externalURL === 'string' ? { externalURL: details.externalURL } : {}),
      ...('mediaTypes' in details && Array.isArray(details.mediaTypes) ? { mediaTypes: details.mediaTypes } : {})
    }
    if (!devicesNamed(request)) return callback(false)
    ask(contents, request).then(callback, () => callback(false))
  })
}
