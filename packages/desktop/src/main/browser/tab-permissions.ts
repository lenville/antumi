import type { Session, WebContents } from 'electron'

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

export function tabPermissionAllowed(permission: string, isMainFrame: boolean): boolean {
  return isMainFrame && TAB_PERMISSIONS.has(permission)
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

// How many questions a site may raise in a minute, and how long that minute is.
const QUESTIONS_PER_SITE = 3
const QUESTION_WINDOW_MS = 60_000

// Each request asked once: while a question waits, the same request (same site, permission, app
// link and devices) waits on its answer, and the answer is kept until Antumi restarts. A request
// that differs is asked about on its own, so one Allow never answers for an app or a device the
// dialog did not name. A page cannot pile dialogs up: a site has one question open at a time, and
// a few a minute, the rest refused unasked (and asked again later); a block covers the site's
// later requests for that permission until restart.
export function askingOnce(ask: TabPermissionAsk, now: () => number = Date.now): TabPermissionAsk {
  const answers = new Map<string, Promise<boolean>>()
  const blocked = new Set<string>()
  const open = new Set<string>()
  const asked = new Map<string, number[]>()
  return (contents, request) => {
    const site = `${request.origin}\n${request.permission}`
    if (blocked.has(site)) return Promise.resolve(false)
    const key = `${site}\n${request.externalURL ?? ''}\n${[...request.mediaTypes ?? []].sort().join(',')}`
    const known = answers.get(key)
    if (known) return known
    const at = now()
    const recent = (asked.get(request.origin) ?? []).filter((time) => at - time < QUESTION_WINDOW_MS)
    if (open.has(request.origin) || recent.length >= QUESTIONS_PER_SITE) return Promise.resolve(false)
    asked.set(request.origin, [...recent, at])
    open.add(request.origin)
    const answer = ask(contents, request).catch(() => false).then((allowed) => {
      open.delete(request.origin)
      if (!allowed) blocked.add(site)
      return allowed
    })
    answers.set(key, answer)
    return answer
  }
}

// For the tabs' own partition and each plugin's (which asks nobody).
export function guardTabPermissions(tabSession: Session, ask: TabPermissionAsk | null = null): void {
  tabSession.setPermissionCheckHandler((_webContents, permission, _origin, details) => tabPermissionAllowed(permission, details?.isMainFrame !== false))
  tabSession.setPermissionRequestHandler((contents, permission, callback, details) => {
    const isMainFrame = details.isMainFrame !== false
    if (tabPermissionAllowed(permission, isMainFrame)) return callback(true)
    if (!ask || !tabPermissionAskable(permission, isMainFrame)) return callback(false)
    const request: TabPermissionRequest = {
      origin: originOf(details.requestingUrl, contents),
      permission,
      ...('externalURL' in details && typeof details.externalURL === 'string' ? { externalURL: details.externalURL } : {}),
      ...('mediaTypes' in details && Array.isArray(details.mediaTypes) ? { mediaTypes: details.mediaTypes } : {})
    }
    ask(contents, request).then(callback, () => callback(false))
  })
}
