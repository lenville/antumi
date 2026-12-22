import type { BrowserWindowConstructorOptions, HandlerDetails, Rectangle } from 'electron'

// Windows a page opens for itself: a sign-in, a payment, anything calling window.open with a size
// (or asking for a new window outright). Chrome gives those a window; a tab of ours would lose the
// window.opener the flow answers on, and window.open would come back null. A named target such as
// `<a target="docs">` is a tab in Chrome, so a name alone does not make one. No more than a few at a
// time, so a page cannot fill the screen with them.
export const POPUPS_PER_TAB = 4

export function opensAsPopup(details: Pick<HandlerDetails, 'disposition' | 'features'>): boolean {
  if (details.disposition === 'new-window') return true
  return /(?:^|,)\s*(?:width|height)\s*=/i.test(details.features)
}

// A popup smaller than this is no window at all.
const MIN_POPUP = 320
// What a page asking for no size gets, about what Chrome draws for a sign-in.
const DEFAULT_POPUP = { width: 520, height: 640 }

function clamp(value: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, value))
}

function requested(features: string): Map<string, number> {
  const sizes = new Map<string, number>()
  for (const part of features.split(',')) {
    const [rawName, rawValue] = part.split('=')
    const name = rawName?.trim().toLowerCase()
    const value = Number.parseInt(rawValue?.trim() ?? '', 10)
    if (name && Number.isFinite(value)) sizes.set(name, value)
  }
  return sizes
}

// Where a popup of a page's asking goes: its size and place when the display has room, centred on
// the window the page came from when it asked for neither.
export function popupBounds(features: string, parent: Rectangle | null, workArea: Rectangle): Rectangle {
  const asked = requested(features)
  const width = clamp(asked.get('width') ?? DEFAULT_POPUP.width, MIN_POPUP, workArea.width)
  const height = clamp(asked.get('height') ?? DEFAULT_POPUP.height, MIN_POPUP, workArea.height)
  const anchor = parent ?? workArea
  const left = asked.get('left') ?? asked.get('screenx') ?? anchor.x + Math.round((anchor.width - width) / 2)
  const top = asked.get('top') ?? asked.get('screeny') ?? anchor.y + Math.round((anchor.height - height) / 2)
  return {
    x: clamp(left, workArea.x, workArea.x + workArea.width - width),
    y: clamp(top, workArea.y, workArea.y + workArea.height - height),
    width,
    height
  }
}

// What a title bar keeps for its buttons and the room beside them, and about how wide it draws a
// letter of an address: the widest of the systems', so an estimate cuts sooner than the system does.
const TITLE_MARGIN = 90
function drawnWidth(text: string): number {
  return [...text].reduce((sum, char) => sum + (/[mw]/.test(char) ? 12 : /[.:/ijl]/.test(char) ? 5 : 9), 0)
}

// What a popup's title bar says: the site whose page is in it, by its frame's own origin. A blank or
// blob: page has that of the page that wrote it, wherever its opener has gone since; one its server sandboxes has none, and
// goes by its address. A host too long for the window loses its front, as its end is what says whose
// it is, and the system would cut that.
export function popupTitle({ origin, url }: { origin: string; url: string }, width: number): string {
  const site = [origin, ...(origin === 'null' ? [url] : [])].find((each) => /^https?:\/\//i.test(each) && URL.canParse(each))
  if (!site) return 'about:blank'
  const { protocol, host } = new URL(site)
  const room = width - TITLE_MARGIN - drawnWidth(`${protocol}//`)
  if (drawnWidth(host) <= room) return `${protocol}//${host}`
  let end = host
  while (end.length > 1 && drawnWidth(`…${end}`) > room) end = end.slice(1)
  return `${protocol}//…${end}`
}

// A window of its own on the session of the tab that opened it, so a login there is a login on the
// site. It comes up once it has something to paint. inherited is what Electron made of the page's
// own features string (frame, alwaysOnTop, title and the rest): only what ties the window to its
// opener is taken from it, so it always looks like a window of a page's.
export function popupWindowOptions(input: {
  inherited: BrowserWindowConstructorOptions
  features: string
  parent: Rectangle | null
  workArea: Rectangle
  partition: string
}): BrowserWindowConstructorOptions {
  return {
    // The page's contents, already made: a window without them would be cut off from its opener.
    ...('webContents' in input.inherited ? { webContents: input.inherited.webContents } : {}),
    ...popupBounds(input.features, input.parent, input.workArea),
    // For the page's own resizing too, which would leave no title to read.
    minWidth: MIN_POPUP,
    minHeight: MIN_POPUP,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      ...input.inherited.webPreferences,
      partition: input.partition,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  }
}
