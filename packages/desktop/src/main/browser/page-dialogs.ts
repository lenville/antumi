import type { WebContents } from 'electron'

// What a page's alert or confirm says, and the site of the frame that raised it ('' for a page with
// no origin of its own). prompt() never comes this far: Electron refuses it in the page.
export type PageDialog = { kind: 'alert' | 'confirm'; site: string; text: string }
export type AnswerDialog = (dialog: PageDialog, signal: AbortSignal) => boolean | Promise<boolean>

type DialogFrame = { origin: string; parent: DialogFrame | null; processId: number; routingId: number; detached: boolean; isDestroyed(): boolean }
type RunDialog = { frame: DialogFrame | null; dialogType: string; messageText: string }
type DialogEvents = {
  removeAllListeners(event: '-run-dialog'): unknown
  on(event: '-run-dialog', listener: (info: RunDialog, answer: (ok: boolean, input: string) => void) => void): unknown
  on(event: '-cancel-dialogs', listener: () => void): unknown
}

const MAX_TEXT = 2_000
// Nothing tells of a frame going while its dialog waits.
const LOOK_EVERY_MS = 500

function siteOf(origin: string | undefined): string {
  return origin && /^https?:\/\//i.test(origin) && URL.canParse(origin) ? new URL(origin).host : ''
}

// Whether the document that raised a dialog is still there to be answered. Electron passes the answer
// on to it unseen, and answering one that is gone takes the whole app down with it. A frame that has
// moved on to another document keeps its place in the page but not its ids.
function raisedBy(frame: DialogFrame): () => boolean {
  const { processId, routingId } = frame
  return () => !frame.isDestroyed() && !frame.detached && frame.processId === processId && frame.routingId === routingId
}

// Whether a frame is the page's own: every one above it is of its origin, so the page stands still
// with it. Another site's frame can be taken away while its dialog waits, which leaves nothing to
// answer and Chromium taking the dialog for open: no other site's frame then loads in that tab again.
// Chrome shows none of theirs either.
function ofPage(frame: DialogFrame): boolean {
  if (!frame.parent) return true
  if (frame.origin === 'null') return false
  for (let above: DialogFrame | null = frame.parent; above; above = above.parent) if (above.origin !== frame.origin) return false
  return true
}

// Takes a page's dialogs from Electron, whose own box names no site, holds up the whole app where no
// window has it, and comes again for as long as the page likes. The page waits for answer; the app
// does not. One at a time: a second frame's waits for the first's. Should Electron stop emitting
// these (they are its own), PAGE_DIALOGS still keeps its box away, and every dialog is answered no.
// refused: told of one answered no there and then, as it is of another site's frame.
export function takePageDialogs(contents: WebContents, answer: AnswerDialog, refused: (dialog: PageDialog) => void = () => {}): void {
  const events = contents as unknown as DialogEvents
  const waiting = new Set<() => void>()
  let before: Promise<unknown> = Promise.resolve()
  events.removeAllListeners('-run-dialog')
  events.on('-run-dialog', (info, reply) => {
    const dialog: PageDialog = { kind: info.dialogType === 'confirm' ? 'confirm' : 'alert', site: siteOf(info.frame?.origin), text: info.messageText.slice(0, MAX_TEXT) }
    // There is only now to answer.
    if (!info.frame || !ofPage(info.frame)) {
      reply(false, '')
      refused(dialog)
      return
    }
    const there = raisedBy(info.frame)
    const abort = new AbortController()
    let look: NodeJS.Timeout | null = null
    const settle = (ok: boolean) => {
      if (!waiting.delete(callOff)) return
      if (look) clearInterval(look)
      if (there()) reply(ok, '')
    }
    // Answered there and then, while there is still a frame to answer; one whose page stays (another
    // frame's moving calls off them all) would otherwise stand still for ever.
    const callOff = () => {
      settle(false)
      abort.abort()
    }
    waiting.add(callOff)
    look = setInterval(() => { if (!there()) callOff() }, LOOK_EVERY_MS)
    const turn = before.then(() => !abort.signal.aborted && answer(dialog, abort.signal)).catch(() => false)
    before = turn
    void turn.then(settle)
  })
  events.on('-cancel-dialogs', () => { for (const callOff of [...waiting]) callOff() })
}

// What the panel shows of a tab's dialogs: the one waiting for the user, and the last one answered
// without them. again: the page has asked before, so it can be told to stop.
export type TabDialogState = { tabId: string; asked: (PageDialog & { id: number; again: boolean }) | null; missed: PageDialog | null }
type Waiting = PageDialog & { id: number; again: boolean; settle(ok: boolean): void }
type Kept = { asked: Waiting | null; missed: PageDialog | null; missedAt: number; count: number; stopped: boolean }

// A page can raise them faster than anyone reads.
const TELL_MISSED_EVERY_MS = 1_000

export class TabDialogs {
  private readonly tabs = new Map<string, Kept>()
  private ids = 0

  constructor(private readonly changed: (state: TabDialogState) => void, private readonly now: () => number = Date.now) {}

  private of(tabId: string): Kept {
    const kept = this.tabs.get(tabId) ?? { asked: null, missed: null, missedAt: -Infinity, count: 0, stopped: false }
    this.tabs.set(tabId, kept)
    return kept
  }

  state(tabId: string): TabDialogState {
    const { asked = null, missed = null } = this.tabs.get(tabId) ?? {}
    return { tabId, asked: asked && { id: asked.id, kind: asked.kind, site: asked.site, text: asked.text, again: asked.again }, missed }
  }

  // asks: whether the user is there to answer; else it is a no, which the panel tells of afterwards.
  answer(tabId: string, dialog: PageDialog, asks: boolean, signal: AbortSignal): boolean | Promise<boolean> {
    const kept = this.of(tabId)
    if (kept.stopped) return false
    if (!asks) {
      this.miss(tabId, kept, dialog)
      return false
    }
    kept.asked?.settle(false)
    return new Promise((resolve) => {
      const settle = (ok: boolean) => {
        if (kept.asked !== asked) return
        kept.asked = null
        signal.removeEventListener('abort', gone)
        this.changed(this.state(tabId))
        resolve(ok)
      }
      const gone = () => settle(false)
      const asked: Waiting = { ...dialog, id: ++this.ids, again: kept.count++ > 0, settle }
      kept.asked = asked
      kept.missed = null
      signal.addEventListener('abort', gone, { once: true })
      this.changed(this.state(tabId))
    })
  }

  // One nobody could be asked about (takePageDialogs).
  refuse(tabId: string, dialog: PageDialog): void {
    const kept = this.of(tabId)
    if (!kept.stopped) this.miss(tabId, kept, dialog)
  }

  // The user's answer, to the dialog they saw. stop: and no more of them from this page.
  reply(tabId: string, id: number, ok: boolean, stop: boolean): void {
    const kept = this.tabs.get(tabId)
    if (kept?.asked?.id !== id) return
    if (stop) kept.stopped = true
    kept.asked.settle(ok)
  }

  // Something else needs the page now, which stands still while it waits.
  dismiss(tabId: string): void {
    const kept = this.tabs.get(tabId)
    if (!kept?.asked) return
    const { kind, site, text, settle } = kept.asked
    this.miss(tabId, kept, { kind, site, text })
    settle(false)
  }

  // Another page is in the tab: what the last one said is over. byItself: nobody asked for it, so a
  // page told to stop is not free to go on by loading itself again, or another site that sends it back.
  moved(tabId: string, byItself: boolean): void {
    const kept = this.tabs.get(tabId)
    if (!kept) return
    const shown = kept.missed !== null
    kept.missed = null
    if (!byItself) Object.assign(kept, { missedAt: -Infinity, count: 0, stopped: false })
    if (shown) this.changed(this.state(tabId))
  }

  forget(tabId: string): void {
    this.tabs.get(tabId)?.asked?.settle(false)
    this.tabs.delete(tabId)
  }

  private miss(tabId: string, kept: Kept, dialog: PageDialog): void {
    if (this.now() - kept.missedAt < TELL_MISSED_EVERY_MS) return
    kept.missed = dialog
    kept.missedAt = this.now()
    this.changed(this.state(tabId))
  }
}
