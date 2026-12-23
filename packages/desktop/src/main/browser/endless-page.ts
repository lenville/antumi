import type { WebContents } from 'electron'

// How much a page may tell the app of itself: this many messages a second for as long as it likes,
// and so many more at once.
const EACH_SECOND = 5_000
const AT_ONCE = 40_000
// A long one is as many messages as it has times this many characters.
const CHARS_PER_MESSAGE = 3_000
// Moving or sizing its window costs the app more than any message, and a few in a second do for
// placing it; the rest are left out.
const PLACING = 80
const PLACED_EACH_SECOND = 10

const heardOf = new WeakMap<WebContents, (weight: number) => void>()

// How many characters a message carries, near enough: what is deep in it, or beyond the first few
// hundred parts, is not worth the counting.
export function charsIn(value: unknown): number {
  let parts = 300
  const count = (part: unknown, depth: number): number => {
    if (parts-- <= 0) return 0
    if (typeof part === 'string') return part.length
    if (typeof part !== 'object' || part === null || depth === 0) return 0
    let sum = 0
    for (const each of Object.values(part)) sum += count(each, depth - 1)
    return sum
  }
  return count(value, 5)
}

// Stops a page that never stops renaming itself, changing its icon, writing in its console, making
// requests or moving about. Each is a message to the main process, which has no say in how fast they
// come: a loop of them fills it up until nothing in Antumi answers, and then takes it down.
export function stopEndlessPage(contents: WebContents, stop: () => void): void {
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
  heardOf.set(contents, heard)
  contents.on('page-title-updated', () => heard(1))
  contents.on('page-favicon-updated', (_event, icons) => heard(weigh(charsIn(icons))))
  contents.on('console-message', ({ message }) => heard(weigh(message.length)))
  contents.debugger.on('message', (_event, _method, params: unknown) => debugged(weigh(charsIn(params))))
  let placed = 0
  let since = 0
  contents.on('content-bounds-updated', (event) => {
    heard(PLACING)
    const now = Date.now()
    if (now - since >= 1000) { since = now; placed = 0 }
    if (++placed > PLACED_EACH_SECOND) event.preventDefault()
  })
}

// Something else the page asked the app for, which it could ask for without end too.
export function pageAsked(contents: WebContents | null): void {
  if (contents) heardOf.get(contents)?.(1)
}
