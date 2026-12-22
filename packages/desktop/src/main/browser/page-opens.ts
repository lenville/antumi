const WINDOW_MS = 60_000
const OPENS_PER_WINDOW = 3
// A click opens one tab, or two or three where a site means to; more within the time a click
// answers for are the page's own.
const CLICK_MS = 2_000
const OPENS_PER_CLICK = 3
// Tabs a page opened by itself that are still there.
const STANDING = 8

// How many tabs pages open. A tab a page opened counts with the page that opened it, however far
// down: each starting afresh would let a page that opens itself fill the browser.
export class PageOpens {
  private readonly familyOf = new Map<string, string>()
  private readonly unasked = new Map<string, number[]>()
  private readonly clicked = new Map<string, number[]>()
  // Tabs opened without a click, each with its family.
  private readonly standing = new Map<string, string>()

  private family(tabId: string): string { return this.familyOf.get(tabId) ?? tabId }

  // Whether a tab's page may open another now, counted when it may; byUser: a click just asked.
  // Says whether the new tab is the user's, null for none at all.
  take(tabId: string, byUser: boolean, now: number): { byUser: boolean } | null {
    const family = this.family(tabId)
    const clicks = (this.clicked.get(family) ?? []).filter((time) => now - time < CLICK_MS)
    if (byUser && clicks.length < OPENS_PER_CLICK) {
      this.clicked.set(family, [...clicks, now])
      return { byUser: true }
    }
    const recent = (this.unasked.get(family) ?? []).filter((time) => now - time < WINDOW_MS)
    if (recent.length >= OPENS_PER_WINDOW) return null
    if ([...this.standing.values()].filter((each) => each === family).length >= STANDING) return null
    this.unasked.set(family, [...recent, now])
    return { byUser: false }
  }

  opened(openerId: string, tabId: string, byUser: boolean): void {
    const family = this.family(openerId)
    this.familyOf.set(openerId, family)
    this.familyOf.set(tabId, family)
    if (!byUser) this.standing.set(tabId, family)
  }

  // The family's count stays while any of its tabs does.
  forget(tabId: string): void {
    const family = this.family(tabId)
    this.familyOf.delete(tabId)
    this.standing.delete(tabId)
    if ([...this.familyOf.values()].includes(family)) return
    this.unasked.delete(family)
    this.clicked.delete(family)
  }
}
