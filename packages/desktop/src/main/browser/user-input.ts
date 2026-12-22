import { openCredit, type OpenCredit } from './page-opens'

export const USER_INPUT: ReadonlySet<string> = new Set(['mouseDown', 'rawKeyDown', 'keyDown', 'gestureTap'])
// Often enough to keep a tab the user is working in theirs, which core holds for a few seconds.
const TELL_EVERY_MS = 1_000
// A page's window.open answers the click that asked for it at once; one long after came of itself.
export const OPENED_BY_INPUT_MS = 2_000
const CLICKS = new Set(['mouseDown', 'gestureTap'])
// Keys that press a button or follow a link, a sign-in's among them. Any other key may be a site's
// shortcut for opening a tab, but never puts a window on the screen: it is mostly typing.
const PRESSING_KEYS = new Set(['Enter', ' '])
// Held for the sake of another key or click; they ask for nothing themselves.
const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'Fn'])

// The user's clicks and keys in tabs' pages, apart from an agent's own actions: what core is told
// so the tab is the user's to take somewhere, and whether a tab a page opens was opened by them.
export class UserInputs {
  private readonly told = new Map<string, number>()
  // Each tab's last click and last key, with what each may still open: a page may open its sign-in
  // a moment after the click, and a key pressed meanwhile takes nothing from it.
  private readonly clicks = new Map<string, { at: number; credit: OpenCredit }>()
  private readonly keys = new Map<string, { at: number; credit: OpenCredit }>()

  // An input in a tab's page: true when core should hear of it now.
  note(tabId: string, type: string, agentActing: boolean, now: number): boolean {
    if (agentActing || !USER_INPUT.has(type)) return false
    if (CLICKS.has(type)) this.clicks.set(tabId, { at: now, credit: openCredit({ byUser: true, key: false, popup: true }) })
    if (now - (this.told.get(tabId) ?? -Infinity) < TELL_EVERY_MS) return false
    this.told.set(tabId, now)
    return true
  }

  // A key about to reach a tab's page. One held down is one press.
  key(tabId: string, input: { type: string; key: string; isAutoRepeat: boolean }, agentActing: boolean, now: number): void {
    if (agentActing || input.type !== 'keyDown' || input.isAutoRepeat || MODIFIERS.has(input.key)) return
    this.keys.set(tabId, { at: now, credit: openCredit({ byUser: true, key: true, popup: PRESSING_KEYS.has(input.key) }) })
  }

  // A link the user just clicked opens its own tab: that tab is theirs to take too. Null when no
  // click or key of theirs asked, or it opened all it may.
  opensForUser(openerId: string, agentActing: boolean, now: number): OpenCredit | null {
    if (agentActing) return null
    for (const last of [this.clicks.get(openerId), this.keys.get(openerId)]) {
      if (last && last.credit.left > 0 && now - last.at < OPENED_BY_INPUT_MS) return last.credit
    }
    return null
  }

  forget(tabId: string): void {
    this.told.delete(tabId)
    this.clicks.delete(tabId)
    this.keys.delete(tabId)
  }
}
