import { type OpenCredit, OPENS_PER_CLICK } from './page-opens'

const USER_INPUT = new Set(['mouseDown', 'rawKeyDown', 'keyDown', 'gestureTap'])
// Often enough to keep a tab the user is working in theirs, which core holds for a few seconds.
const TELL_EVERY_MS = 1_000
// A page's window.open answers the click that asked for it at once; one long after came of itself.
export const OPENED_BY_INPUT_MS = 2_000
// What can follow a link. Every key would do for a browser, but then typing in a page would let it
// open tabs without end.
const CLICKS = new Set(['mouseDown', 'gestureTap'])
const CLICK_KEYS = new Set(['Enter', ' '])

// The user's clicks and keys in tabs' pages, apart from an agent's own actions: what core is told
// so the tab is the user's to take somewhere, and whether a tab a page opens was opened by them.
export class UserInputs {
  private readonly told = new Map<string, number>()
  // Each tab's last click, or key that clicks, with what it may still open.
  private readonly last = new Map<string, { at: number; credit: OpenCredit }>()

  // An input in a tab's page: true when core should hear of it now.
  note(tabId: string, type: string, agentActing: boolean, now: number): boolean {
    if (agentActing || !USER_INPUT.has(type)) return false
    if (CLICKS.has(type)) this.clicked(tabId, now)
    if (now - (this.told.get(tabId) ?? -Infinity) < TELL_EVERY_MS) return false
    this.told.set(tabId, now)
    return true
  }

  // A key about to reach a tab's page. One held down is one press.
  key(tabId: string, input: { type: string; key: string; isAutoRepeat: boolean }, agentActing: boolean, now: number): void {
    if (!agentActing && input.type === 'keyDown' && !input.isAutoRepeat && CLICK_KEYS.has(input.key)) this.clicked(tabId, now)
  }

  private clicked(tabId: string, now: number): void {
    this.last.set(tabId, { at: now, credit: { byUser: true, left: OPENS_PER_CLICK } })
  }

  // A link the user just clicked opens its own tab: that tab is theirs to take too. Null when no
  // click of theirs asked, or it opened all it may.
  opensForUser(openerId: string, agentActing: boolean, now: number): OpenCredit | null {
    const last = this.last.get(openerId)
    return !agentActing && last && last.credit.left > 0 && now - last.at < OPENED_BY_INPUT_MS ? last.credit : null
  }

  forget(tabId: string): void {
    this.told.delete(tabId)
    this.last.delete(tabId)
  }
}
