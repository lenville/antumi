import type { Session } from 'electron'

// What a page in a built-in browser tab may have without asking: going full screen and writing to
// the clipboard, from its top frame. Electron grants every request a session has no handler for,
// so without this a page an agent opened, or a frame inside it, could turn on the camera or the
// microphone the user once allowed Antumi for voice input, read the location, or launch another
// app through its URL scheme, and nobody would be asked.
const TAB_PERMISSIONS = new Set(['fullscreen', 'clipboard-sanitized-write'])

export function tabPermissionAllowed(permission: string, isMainFrame: boolean): boolean {
  return isMainFrame && TAB_PERMISSIONS.has(permission)
}

// For the tabs' own partition and each plugin's.
export function guardTabPermissions(tabSession: Session): void {
  tabSession.setPermissionCheckHandler((_webContents, permission, _origin, details) => tabPermissionAllowed(permission, details?.isMainFrame !== false))
  tabSession.setPermissionRequestHandler((_webContents, permission, callback, details) => callback(tabPermissionAllowed(permission, details.isMainFrame !== false)))
}
