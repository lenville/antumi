import type { Rectangle, WebContents } from 'electron'

// How much a page may tell the app of itself: this many messages a second for as long as it likes,
// and so many more at once.
const EACH_SECOND = 5_000
const AT_ONCE = 40_000
// A long one is as many messages as it has times this many characters.
const CHARS_PER_MESSAGE = 3_000
// What comes and goes over a WebSocket is told of too, but goes no further than the app's first look
// (tab-cdp-proxy): a remote screen or a large file is no harm.
const CHARS_PER_FRAME = 20_000
// Moving or sizing its window, or writing to the clipboard, costs the app more than any message.
// So many in a second are done as they come. Of the rest, a window goes where it was last asked to
// every so often, and the clipboard is left alone. An animation asks no more often than the screen
// is drawn, for its place and its size each; more than that is a loop, to be stopped at once.
const COSTLY = 200
const PUT_OFF = 10
const PUT_OFF_EACH_SECOND = 250
const LOOPING = 2_000
const PLACED_EACH_SECOND = 10
const PLACED_EVERY_MS = 50
const COPIED_EACH_SECOND = 10

type Asked = (permission: string | null) => boolean
const askers = new WeakMap<WebContents, Asked>()

// How many characters a message carries, down to its last part and the names of its parts (a page
// names its own headers): whatever was left uncounted is where a page would put them.
export function charsIn(value: unknown): number {
  const parts: unknown[] = [value]
  let sum = 0
  while (parts.length > 0) {
    const part = parts.pop()
    if (typeof part === 'string') sum += part.length
    else if (Array.isArray(part)) for (const each of part) parts.push(each)
    else if (typeof part === 'object' && part !== null) for (const [name, each] of Object.entries(part)) { sum += name.length; parts.push(each) }
    else sum++
  }
  return sum
}

// Whether there is room for one more in this second.
function eachSecond(most: number): () => boolean {
  let count = 0
  let since = 0
  return () => {
    const now = Date.now()
    if (now - since >= 1000) { since = now; count = 0 }
    return ++count <= most
  }
}

// Stops a page that never stops renaming itself, changing its icon, writing in its console, making
// requests or moving about. Each is a message to the main process, which has no say in how fast they
// come: a loop of them fills it up until nothing in Antumi answers, and then takes it down.
// place: puts the page's window where it last asked, when it asks too often for each to be done.
export function stopEndlessPage(contents: WebContents, stop: () => void, place?: (bounds: Rectangle) => void): void {
  const limit = () => {
    let level = 0
    let last = Date.now()
    return (weight: number) => {
      const now = Date.now()
      level = Math.max(0, level - (now - last) * EACH_SECOND / 1000) + weight
      last = now
      if (level <= AT_ONCE) return
      level = 0
      stop()
    }
  }
  const weigh = (chars: number) => 1 + chars / CHARS_PER_MESSAGE
  // Apart from what the debugger tells, which has every console line again.
  const heard = limit()
  const debugged = limit()
  const copied = eachSecond(COPIED_EACH_SECOND)
  askers.set(contents, (permission) => {
    const copying = permission === 'clipboard-sanitized-write'
    heard(copying ? COSTLY : 1)
    return !copying || copied()
  })
  contents.on('page-title-updated', () => heard(1))
  contents.on('page-favicon-updated', (_event, icons) => heard(weigh(charsIn(icons))))
  contents.on('console-message', ({ message, sourceId }) => heard(weigh(message.length + sourceId.length)))
  contents.debugger.on('message', (_event, method, params: unknown) => {
    debugged(isWebSocketFrame(method) ? 1 + charsIn(params) / CHARS_PER_FRAME : weigh(charsIn(params)))
  })
  const placed = eachSecond(PLACED_EACH_SECOND)
  const animated = eachSecond(PUT_OFF_EACH_SECOND)
  let last: Rectangle | null = null
  contents.on('content-bounds-updated', (event, bounds) => {
    if (placed()) { heard(COSTLY); last = null; return }
    heard(animated() ? PUT_OFF : LOOPING)
    event.preventDefault()
    if (!last && place) setTimeout(() => { if (last && !contents.isDestroyed()) place(last); last = null }, PLACED_EVERY_MS).unref()
    last = bounds
  })
}

export const isWebSocketFrame = (method: string): boolean => method.startsWith('Network.webSocketFrame')

// Something the page asked the app for, which it could ask for without end too: whether it may still.
export function pageMayAsk(contents: WebContents, permission: string): boolean {
  return askers.get(contents)?.(permission) ?? true
}
// It only looked up whether it may, which uses up none of what it may do.
export function pageLookedUp(contents: WebContents | null): void {
  if (contents) askers.get(contents)?.(null)
}
