const WINDOW_MS = 60_000
// How many tabs a family of pages (see PageOpens) opens a minute, and how many of them stand at
// once: of its own accord, and for a key. A key may be a link's Enter or a reader's shortcut, or
// only typing, and nothing here can tell them apart, so it buys little and that little is counted.
const LIMITS = { page: { aMinute: 3, standing: 8 }, key: { aMinute: 6, standing: 12 } } as const
type Counted = keyof typeof LIMITS
// A click opens one tab, or two or three where a site means to; more are the page's own.
const OPENS_PER_CLICK = 3
const OPENS_PER_KEY = 1

// What one click or key, the user's or the agent's, may still open. Each tab opened for it takes
// one, and what is left goes with the next. popup: whether it may put a window on the user's screen.
export type OpenCredit = { byUser: boolean; key: boolean; popup: boolean; left: number }
export function openCredit(of: { byUser: boolean; key: boolean; popup: boolean }): OpenCredit {
  return { ...of, left: of.key ? OPENS_PER_KEY : OPENS_PER_CLICK }
}
// An agent's clicks may come faster than a page answers them, so the one before leaves the next what
// it has yet to open. Only that one's: a row of clicks does not save up, nor do keys at all.
export function followingCredit(before: OpenCredit, next: OpenCredit): OpenCredit {
  return next.key ? next : { ...next, left: next.left + Math.min(before.left, OPENS_PER_CLICK) }
}
// A tab or window about to open. place holds it in the counts until the tab is there (opened), or is
// not to be or the window is gone (forget): a page that closes itself meanwhile leaves its family standing.
export type TakenOpen = { byUser: boolean; place: string }

// How many tabs pages open. A tab a page opened counts with the page that opened it, however far
// down: each starting afresh would let a page that opens itself fill the browser.
export class PageOpens {
  private readonly familyOf = new Map<string, string>()
  private readonly recent: Record<Counted, Map<string, number[]>> = { page: new Map(), key: new Map() }
  // Tabs opened without a click that are still there.
  private readonly standing = new Map<string, { family: string; as: Counted }>()
  private places = 0

  private family(tabId: string): string { return this.familyOf.get(tabId) ?? tabId }

  private admits(family: string, as: Counted, now: number): boolean {
    const recent = (this.recent[as].get(family) ?? []).filter((time) => now - time < WINDOW_MS)
    if (recent.length >= LIMITS[as].aMinute) return false
    if ([...this.standing.values()].filter((each) => each.family === family && each.as === as).length >= LIMITS[as].standing) return false
    this.recent[as].set(family, [...recent, now])
    return true
  }

  private hold(tabId: string, byUser: boolean, as: Counted | null): TakenOpen {
    const family = this.family(tabId)
    const place = `opening:${++this.places}`
    this.familyOf.set(tabId, family)
    this.familyOf.set(place, family)
    if (as) this.standing.set(place, { family, as })
    return { byUser, place }
  }

  // Opens one on what a click or key may still open; null when none asked, or that is used up. A
  // click, an agent's too, opens its link whatever else stands, as agents read results a tab each.
  spend(tabId: string, credit: OpenCredit | null, now: number): TakenOpen | null {
    if (!credit || credit.left <= 0) return null
    if (credit.key && !this.admits(this.family(tabId), 'key', now)) return null
    credit.left--
    return this.hold(tabId, credit.byUser, credit.key ? 'key' : null)
  }

  // Whether a tab's page may open another now, on credit or else as the page's own. Says whether the
  // new tab is the user's, null for none at all.
  take(tabId: string, credit: OpenCredit | null, now: number): TakenOpen | null {
    return this.spend(tabId, credit, now) ?? (this.admits(this.family(tabId), 'page', now) ? this.hold(tabId, false, 'page') : null)
  }

  // The tab a place was held for is there, and takes it over.
  opened(place: string, tabId: string): void {
    this.familyOf.set(tabId, this.family(place))
    const standing = this.standing.get(place)
    if (standing) this.standing.set(tabId, standing)
    this.forget(place)
  }

  // A tab that closed, or a place no tab came to. The family's count stays while any of its tabs does.
  forget(id: string): void {
    const family = this.family(id)
    this.familyOf.delete(id)
    this.standing.delete(id)
    if ([...this.familyOf.values()].includes(family)) return
    for (const recent of Object.values(this.recent)) recent.delete(family)
  }
}
