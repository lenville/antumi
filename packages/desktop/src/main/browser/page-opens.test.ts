import { describe, expect, it } from 'vitest'
import { type OpenAsker, PageOpens } from './page-opens'

// Takes a place and has the tab come to it.
function openTab(opens: PageOpens, from: string, to: string, asker: OpenAsker, at: number): boolean | null {
  const taken = opens.take(from, asker, at)
  if (!taken) return null
  opens.opened(taken.place, to)
  return taken.byUser
}

describe('tabs pages open', () => {
  it('lets a page open three a minute by itself, counting the tabs it opened as one with it', () => {
    const opens = new PageOpens()
    expect(openTab(opens, 'a', 'b', 'page', 0)).toBe(false)
    expect(openTab(opens, 'b', 'c', 'page', 1)).toBe(false)
    expect(openTab(opens, 'c', 'd', 'page', 2)).toBe(false)
    for (const tab of ['a', 'b', 'c', 'd']) expect(opens.take(tab, 'page', 3)).toBeNull()
    expect(opens.take('elsewhere', 'page', 3)).toMatchObject({ byUser: false })
    // Closing the first does not start the rest afresh.
    opens.forget('a')
    expect(opens.take('d', 'page', 4)).toBeNull()
    expect(opens.take('d', 'page', 60_003)).toMatchObject({ byUser: false })
  })

  it('counts a tab from when it is asked for: a page closing itself first leaves its count to it', () => {
    const opens = new PageOpens()
    const taken = [0, 1, 2].map((at) => opens.take('a', 'page', at))
    opens.forget('a')
    taken.forEach((each, n) => opens.opened(each?.place ?? '', `t${n}`))
    for (const tab of ['t0', 't1', 't2']) expect(opens.take(tab, 'page', 10)).toBeNull()
  })

  it('gives back the place of a tab that never came', () => {
    const opens = new PageOpens()
    for (let n = 0; n < 12; n++) {
      const taken = opens.take('a', 'page', n * 60_000)
      expect(taken).not.toBeNull()
      opens.forget(taken?.place ?? '')
    }
  })

  it('stops at eight standing however slowly they come, and goes on once some are closed', () => {
    const opens = new PageOpens()
    for (let n = 0; n < 8; n++) expect(openTab(opens, 'a', `t${n}`, 'page', n * 60_000)).toBe(false)
    expect(opens.take('a', 'page', 9 * 60_000)).toBeNull()
    opens.forget('t0')
    expect(opens.take('a', 'page', 9 * 60_000)).toMatchObject({ byUser: false })
  })

  it('gives a click three tabs, and counts more as the page\'s own', () => {
    const opens = new PageOpens()
    expect([1, 2, 3].map((at) => opens.take('a', 'user', at)?.byUser)).toEqual([true, true, true])
    expect([4, 5, 6].map((at) => opens.take('a', 'user', at)?.byUser)).toEqual([false, false, false])
    expect(opens.take('a', 'user', 7)).toBeNull()
    expect(opens.take('a', 'user', 2_500)).toMatchObject({ byUser: true })
  })

  it('opens the link each of an agent\'s actions clicks, however many stand, and no more for it', () => {
    const opens = new PageOpens()
    for (let n = 1; n <= 20; n++) expect(openTab(opens, 'results', `t${n}`, { action: n }, n)).toBe(false)
    // What the page adds to an action is its own.
    const extra = [1, 2, 3, 4].map((at) => opens.take('results', { action: 20 }, 100 + at) !== null)
    expect(extra).toEqual([true, true, true, false])
    // Two tabs acted in at once each open theirs.
    expect(opens.take('t1', { action: 22 }, 200)).not.toBeNull()
    expect(opens.take('t2', { action: 21 }, 201)).not.toBeNull()
  })
})
