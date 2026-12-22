import { describe, expect, it } from 'vitest'
import { followingCredit, openCredit, type OpenCredit, PageOpens } from './page-opens'

const click = (byUser: boolean): OpenCredit => openCredit({ byUser, key: false, popup: byUser })
const key = (byUser = true): OpenCredit => openCredit({ byUser, key: true, popup: false })

// Takes a place and has the tab come to it.
function openTab(opens: PageOpens, from: string, to: string, credit: OpenCredit | null, at: number): boolean | null {
  const taken = opens.take(from, credit, at)
  if (!taken) return null
  opens.opened(taken.place, to)
  return taken.byUser
}

describe('tabs pages open', () => {
  it('lets a page open three a minute by itself, counting the tabs it opened as one with it', () => {
    const opens = new PageOpens()
    expect(openTab(opens, 'a', 'b', null, 0)).toBe(false)
    expect(openTab(opens, 'b', 'c', null, 1)).toBe(false)
    expect(openTab(opens, 'c', 'd', null, 2)).toBe(false)
    for (const tab of ['a', 'b', 'c', 'd']) expect(opens.take(tab, null, 3)).toBeNull()
    expect(opens.take('elsewhere', null, 3)).toMatchObject({ byUser: false })
    // Closing the first does not start the rest afresh.
    opens.forget('a')
    expect(opens.take('d', null, 4)).toBeNull()
    expect(opens.take('d', null, 60_003)).toMatchObject({ byUser: false })
  })

  it('counts a tab from when it is asked for: a page closing itself first leaves its count to it', () => {
    const opens = new PageOpens()
    const taken = [0, 1, 2].map((at) => opens.take('a', null, at))
    opens.forget('a')
    taken.forEach((each, n) => opens.opened(each?.place ?? '', `t${n}`))
    for (const tab of ['t0', 't1', 't2']) expect(opens.take(tab, null, 10)).toBeNull()
  })

  it('gives back the place of a tab that never came', () => {
    const opens = new PageOpens()
    for (let n = 0; n < 12; n++) {
      const taken = opens.take('a', null, n * 60_000)
      expect(taken).not.toBeNull()
      opens.forget(taken?.place ?? '')
    }
  })

  it('stops at eight standing however slowly they come, and goes on once some are closed', () => {
    const opens = new PageOpens()
    for (let n = 0; n < 8; n++) expect(openTab(opens, 'a', `t${n}`, null, n * 60_000)).toBe(false)
    expect(opens.take('a', null, 9 * 60_000)).toBeNull()
    opens.forget('t0')
    expect(opens.take('a', null, 9 * 60_000)).toMatchObject({ byUser: false })
  })

  it('gives each click three tabs, and counts more as the page\'s own', () => {
    const opens = new PageOpens()
    const first = click(true)
    expect([1, 2, 3].map((at) => opens.take('a', first, at)?.byUser)).toEqual([true, true, true])
    expect([4, 5, 6].map((at) => opens.take('a', first, at)?.byUser)).toEqual([false, false, false])
    expect(opens.take('a', first, 7)).toBeNull()
    expect(opens.take('a', click(true), 8)).toMatchObject({ byUser: true })
  })

  it('opens one tab a key, six a minute however fast the typing, then counts them as the page\'s own', () => {
    const opens = new PageOpens()
    const first = key()
    expect(opens.spend('a', first, 0)).toMatchObject({ byUser: true })
    expect(opens.spend('a', first, 0)).toBeNull()
    for (let n = 1; n < 6; n++) expect(openTab(opens, 'a', `k${n}`, key(), n)).toBe(true)
    // From a tab it opened, by an agent's key: the same count.
    expect(opens.spend('k1', key(false), 6)).toBeNull()
    expect([7, 8, 9, 10].map((at) => opens.take('a', key(), at)?.byUser)).toEqual([false, false, false, undefined])
    // A click still opens its link.
    expect(opens.take('a', click(true), 11)).toMatchObject({ byUser: true })
  })

  it('stops at twelve standing that keys opened, and goes on once some are closed', () => {
    const opens = new PageOpens()
    for (let n = 0; n < 12; n++) expect(openTab(opens, 'a', `k${n}`, key(), n * 60_000)).toBe(true)
    expect(opens.spend('a', key(), 13 * 60_000)).toBeNull()
    opens.forget('k0')
    expect(opens.spend('a', key(), 13 * 60_000)).not.toBeNull()
  })

  it('leaves an agent\'s next click what the last has yet to open, and saves up no more', () => {
    let credit = click(false)
    for (let n = 0; n < 10; n++) credit = followingCredit(credit, click(false))
    expect(credit.left).toBe(6)
    expect(followingCredit(credit, key(false)).left).toBe(1)
    expect(followingCredit(key(false), click(false)).left).toBe(3)
  })

  it('opens the link each of an agent\'s clicks asks for, however many stand and whatever ad comes first', () => {
    const opens = new PageOpens()
    for (let n = 1; n <= 20; n++) {
      const credit = click(false)
      expect(openTab(opens, 'results', `ad${n}`, credit, n)).toBe(false)
      expect(openTab(opens, 'results', `t${n}`, credit, n)).toBe(false)
    }
  })
})
