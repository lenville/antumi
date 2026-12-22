import { describe, expect, it } from 'vitest'
import { opensAsPopup, popupBounds, popupTitle, popupWindowOptions } from './popup-window'

const workArea = { x: 0, y: 0, width: 1440, height: 900 }

describe('what a page opens', () => {
  it('takes a window that asked for a size or a new window, and a tab for a link', () => {
    expect(opensAsPopup({ disposition: 'new-window', features: '' })).toBe(true)
    expect(opensAsPopup({ disposition: 'foreground-tab', features: 'width=500,height=600' })).toBe(true)
    expect(opensAsPopup({ disposition: 'foreground-tab', features: '' })).toBe(false)
    expect(opensAsPopup({ disposition: 'background-tab', features: '' })).toBe(false)
  })
})

describe('where a popup goes', () => {
  it('uses the size and place the page asked for', () => {
    expect(popupBounds('width=500,height=600,left=120,top=80', null, workArea)).toEqual({ x: 120, y: 80, width: 500, height: 600 })
  })

  it('centres on the window that opened it when the page asked for no place', () => {
    const parent = { x: 200, y: 100, width: 1000, height: 700 }
    expect(popupBounds('width=500,height=600', parent, workArea)).toEqual({ x: 450, y: 150, width: 500, height: 600 })
  })

  it('gives a page that asked for no size a sign-in sized window, and keeps it on the display', () => {
    const parent = { x: 600, y: 300, width: 1000, height: 700 }
    const bounds = popupBounds('', parent, workArea)
    expect(bounds.width).toBe(520)
    expect(bounds.height).toBe(640)
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(workArea.width)
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(workArea.height)
    expect(popupBounds('width=100,height=100', null, workArea, 'darwin')).toMatchObject({ width: 320, height: 320 })
    expect(popupBounds('width=100,height=100', null, workArea, 'win32')).toMatchObject({ width: 420, height: 420 })
  })
})

describe('the window a popup gets', () => {
  it('stays in the tab session and in the app, whatever the page asked for', () => {
    const options = popupWindowOptions({
      inherited: { title: 'System password', frame: false, alwaysOnTop: true, kiosk: true, transparent: true, webContents: 'made', webPreferences: { partition: 'persist:other', nodeIntegration: true } } as object,
      features: 'width=500,height=600',
      parent: { x: 0, y: 0, width: 1440, height: 900 },
      workArea,
      partition: 'persist:antumi-browser'
    })
    expect(options).toMatchObject({ webContents: 'made', width: 500, height: 600, x: 470, y: 150, show: false })
    expect(options.minWidth).toBeGreaterThanOrEqual(320)
    expect(options.minHeight).toBeGreaterThanOrEqual(320)
    for (const asked of ['title', 'frame', 'alwaysOnTop', 'kiosk', 'transparent']) expect(options).not.toHaveProperty(asked)
    expect(options.webPreferences).toMatchObject({ partition: 'persist:antumi-browser', sandbox: true, contextIsolation: true, nodeIntegration: false })
  })
})

describe('what a popup is called', () => {
  const named = (origin: string, width = 520, url = 'https://elsewhere.example/', platform: NodeJS.Platform = 'darwin') => popupTitle({ origin, url }, width, platform)
  const title = (...of: Parameters<typeof named>) => named(...of).title

  it('names the site whose page it holds, and none for a page of no site', () => {
    expect(title('https://accounts.example.com')).toBe('https://accounts.example.com')
    expect(title('http://localhost:3000')).toBe('http://localhost:3000')
    for (const origin of ['', 'file://']) expect(title(origin)).toBe('about:blank')
    expect(title('null', 520, 'about:blank')).toBe('about:blank')
  })

  it('names a page its server sandboxes by its address, as it has no origin', () => {
    expect(title('null', 520, 'https://evil.example/login')).toBe('https://evil.example')
  })

  it('drops whole names from the front of a host too long for the window', () => {
    const long = 'https://accounts.google.com.mmwwmm.co'
    expect(title(long)).toBe(long)
    expect(title(long, 320)).toBe('https://….com.mmwwmm.co')
    expect(title('https://accounts.google.com', 320)).toBe('https://accounts.google.com')
  })

  it('never cuts inside a name, which could read as another site, and asks for the room instead', () => {
    for (const host of ['wwwbankofamerica.com', 'loginmicrosoftonline.com', 'login.microsoftonline.com', 'a-very-long-name-of-a-shop.co.uk']) {
      const { title: shown, minWidth } = named(`https://${host}`, 320)
      expect(shown).toBe(`https://${host}`)
      expect(minWidth).toBeGreaterThan(320)
      expect(minWidth).toBeLessThan(520)
    }
    expect(named('https://example.com', 320).minWidth).toBe(320)
  })

  it('leaves more room for the buttons where they are wider', () => {
    expect(named('https://example.com', 420, undefined, 'win32').minWidth).toBe(420)
    expect(named('https://login.microsoftonline.com', 420, undefined, 'win32').minWidth).toBeGreaterThan(named('https://login.microsoftonline.com', 420).minWidth)
  })
})
