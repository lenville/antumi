const WINDOW_MS = 60_000
const OPENS_PER_WINDOW = 3
// A click opens one tab, or two or three where a site means to; more within the time a click
// answers for are the page's own.
const CLICK_MS = 2_000
const OPENS_PER_CLICK = 3
// Tabs a page opened by itself that are still there.
const STANDING = 8

// Who asked for a tab: the user's click, one action of the agent's (named, so it counts once), or
// nobody but the page.
export type OpenAsker = 'user' | 'page' | { action: number }
// A tab about to open. place holds it in the counts until the tab is there (opened) or is not to be
// (forget): a page that closes itself meanwhile leaves its family standing.
export type TakenOpen = { byUser: boolean; place: string }

// How many tabs pages open. A tab a page opened counts with the page that opened it, however far
// down: each starting afresh would let a page that opens itself fill the browser.
export class PageOpens {
  private readonly familyOf = new Map<string, string>()
  private readonly unasked = new Map<string, number[]>()
  private readonly clicked = new Map<string, number[]>()
  // Tabs opened without a click, each with its family.
  private readonly standing = new Map<string, string>()
  // The action of the agent's that last opened a tab from each.
  private readonly acted = new Map<string, number>()
  private places = 0

  private family(tabId: string): string { return this.familyOf.get(tabId) ?? tabId }

  private hold(tabId: string, family: string, byUser: boolean, counted: boolean): TakenOpen {
    const place = `opening:${++this.places}`
    this.familyOf.set(tabId, family)
    this.familyOf.set(place, family)
    if (counted) this.standing.set(place, family)
    return { byUser, place }
  }

  // Whether a tab's page may open another now, counted when it may. Says whether the new tab is the
  // user's, null for none at all. An agent's action opens the one link it clicked whatever else
  // stands, as agents read results a tab each; what a page adds to it is the page's own.
  take(tabId: string, asker: OpenAsker, now: number): TakenOpen | null {
    const family = this.family(tabId)
    const clicks = (this.clicked.get(family) ?? []).filter((time) => now - time < CLICK_MS)
    if (asker === 'user' && clicks.length < OPENS_PER_CLICK) {
      this.clicked.set(family, [...clicks, now])
      return this.hold(tabId, family, true, false)
    }
    if (typeof asker === 'object' && this.acted.get(tabId) !== asker.action) {
      this.acted.set(tabId, asker.action)
      return this.hold(tabId, family, false, false)
    }
    const recent = (this.unasked.get(family) ?? []).filter((time) => now - time < WINDOW_MS)
    if (recent.length >= OPENS_PER_WINDOW) return null
    if ([...this.standing.values()].filter((each) => each === family).length >= STANDING) return null
    this.unasked.set(family, [...recent, now])
    return this.hold(tabId, family, false, true)
  }

  // The tab a place was held for is there, and takes it over.
  opened(place: string, tabId: string): void {
    const family = this.family(place)
    this.familyOf.set(tabId, family)
    if (this.standing.has(place)) this.standing.set(tabId, family)
    this.forget(place)
  }

  // A tab that closed, or a place no tab came to. The family's count stays while any of its tabs does.
  forget(id: string): void {
    const family = this.family(id)
    this.familyOf.delete(id)
    this.standing.delete(id)
    this.acted.delete(id)
    if ([...this.familyOf.values()].includes(family)) return
    this.unasked.delete(family)
    this.clicked.delete(family)
  }
}
