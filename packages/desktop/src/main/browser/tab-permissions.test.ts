import { describe, expect, it } from 'vitest'
import { tabPermissionAllowed, tabPermissionAskable } from './tab-permissions'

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
