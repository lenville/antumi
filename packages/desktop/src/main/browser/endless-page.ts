import type { WebContents } from 'electron'

// How much a page may tell the app of itself: this many a second for as long as it likes, and so many
// more at once.
const EACH_SECOND = 5_000
const AT_ONCE = 40_000

// Stops a page that never stops renaming itself, writing in its console or making requests. Each is
// a message to the main process, which has no say in how fast they come: a loop of them fills it up
// until nothing in Antumi answers, and then takes it down.
export function stopEndlessPage(contents: WebContents, stop: () => void): void {
  let level = 0
  let last = Date.now()
  const heard = () => {
    const now = Date.now()
    level = Math.max(0, level - (now - last) * EACH_SECOND / 1000) + 1
    last = now
    if (level <= AT_ONCE) return
    level = 0
    stop()
  }
  contents.on('page-title-updated', heard)
  contents.on('console-message', heard)
  contents.debugger.on('message', heard)
}
