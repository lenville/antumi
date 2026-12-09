import { describe, expect, it } from 'vitest'
import { tabPermissionAllowed } from './tab-permissions'

describe('tabPermissionAllowed', () => {
  it('lets a top frame go full screen and write the clipboard', () => {
    expect(tabPermissionAllowed('fullscreen', true)).toBe(true)
    expect(tabPermissionAllowed('clipboard-sanitized-write', true)).toBe(true)
  })

  it('refuses devices, location, notifications and other apps, and anything a frame asks', () => {
    for (const permission of ['media', 'geolocation', 'notifications', 'openExternal', 'clipboard-read', 'midi', 'hid', 'serial', 'usb']) {
      expect(tabPermissionAllowed(permission, true), permission).toBe(false)
    }
    expect(tabPermissionAllowed('fullscreen', false)).toBe(false)
  })
})
