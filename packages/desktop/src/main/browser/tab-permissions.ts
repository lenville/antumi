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
export type TabPermissionAsk = (contents: WebContents, request: TabPermissionRequest) => Promise<boolean>

function originOf(url: string | undefined, contents: WebContents): string {
  try {
    return new URL(url || contents.getURL()).origin
  } catch {
    return ''
  }
}

// One question per site and permission: while one waits, the same request from that site waits on
// its answer, and once the user blocks it the site is not asked again until Antumi restarts. A page
// cannot pile dialogs up by asking over and over; an allow is asked for each time, as an app it
// opens may be a different one.
export function askingOnce(ask: TabPermissionAsk): TabPermissionAsk {
  const waiting = new Map<string, Promise<boolean>>()
  const blocked = new Set<string>()
  return (contents, request) => {
    const key = `${request.origin}\n${request.permission}`
    if (blocked.has(key)) return Promise.resolve(false)
    const pending = waiting.get(key)
    if (pending) return pending
    const answer = ask(contents, request).catch(() => false).then((allowed) => {
      waiting.delete(key)
      if (!allowed) blocked.add(key)
      return allowed
    })
    waiting.set(key, answer)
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
