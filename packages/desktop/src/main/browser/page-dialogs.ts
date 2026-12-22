import type { WebContents } from 'electron'

// What a page's alert or confirm says, and the site of the frame that raised it ('' for a page with
// no origin of its own). prompt() never comes this far: Electron refuses it in the page.
export type PageDialog = { kind: 'alert' | 'confirm'; site: string; text: string }
export type AnswerDialog = (dialog: PageDialog, signal: AbortSignal) => boolean | Promise<boolean>

type RunDialog = { frame: { origin: string } | null; dialogType: string; messageText: string }
type DialogEvents = {
  removeAllListeners(event: '-run-dialog'): unknown
  on(event: '-run-dialog', listener: (info: RunDialog, answer: (ok: boolean, input: string) => void) => void): unknown
  on(event: '-cancel-dialogs', listener: () => void): unknown
}

const MAX_TEXT = 2_000

function siteOf(origin: string | undefined): string {
  return origin && /^https?:\/\//i.test(origin) && URL.canParse(origin) ? new URL(origin).host : ''
}

// Takes a page's dialogs from Electron, whose own box names no site, holds up the whole app where no
// window has it, and comes again for as long as the page likes. The page waits for answer; the app
// does not. One at a time: a second frame's waits for the first's. Should Electron stop emitting
// these (they are its own), PAGE_DIALOGS still keeps its box away, and every dialog is answered no.
export function takePageDialogs(contents: WebContents, answer: AnswerDialog): void {
  const events = contents as unknown as DialogEvents
  const waiting = new Set<AbortController>()
  let before: Promise<unknown> = Promise.resolve()
  events.removeAllListeners('-run-dialog')
  events.on('-run-dialog', (info, reply) => {
    const dialog: PageDialog = { kind: info.dialogType === 'confirm' ? 'confirm' : 'alert', site: siteOf(info.frame?.origin), text: info.messageText.slice(0, MAX_TEXT) }
    const abort = new AbortController()
    waiting.add(abort)
    const turn = before.then(() => !abort.signal.aborted && answer(dialog, abort.signal)).catch(() => false)
    before = turn
    // Answered even once called off: another frame's page moving calls off them all, and this one's
    // would stand still for ever.
    void turn.then((ok) => { waiting.delete(abort); reply(ok && !abort.signal.aborted, '') })
  })
  events.on('-cancel-dialogs', () => { for (const abort of waiting) abort.abort() })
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

  // Another page is in the tab: what the last one said is over.
  moved(tabId: string): void {
    const kept = this.tabs.get(tabId)
    if (!kept) return
    const shown = kept.missed !== null
    this.tabs.set(tabId, { asked: kept.asked, missed: null, missedAt: -Infinity, count: 0, stopped: false })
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
