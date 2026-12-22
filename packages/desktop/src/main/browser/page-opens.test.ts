import { describe, expect, it } from 'vitest'
import { PageOpens } from './page-opens'

describe('tabs pages open', () => {
  it('lets a page open three a minute by itself, counting the tabs it opened as one with it', () => {
    const opens = new PageOpens()
    expect(opens.take('a', false, 0)).toEqual({ byUser: false }); opens.opened('a', 'b', false)
    expect(opens.take('b', false, 1)).toEqual({ byUser: false }); opens.opened('b', 'c', false)
    expect(opens.take('c', false, 2)).toEqual({ byUser: false }); opens.opened('c', 'd', false)
    for (const tab of ['a', 'b', 'c', 'd']) expect(opens.take(tab, false, 3)).toBeNull()
    expect(opens.take('elsewhere', false, 3)).toEqual({ byUser: false })
    // Closing the first does not start the rest afresh.
    opens.forget('a')
    expect(opens.take('d', false, 4)).toBeNull()
    expect(opens.take('d', false, 60_003)).toEqual({ byUser: false })
  })

  it('stops at eight standing however slowly they come, and goes on once some are closed', () => {
    const opens = new PageOpens()
    for (let n = 0; n < 8; n++) { expect(opens.take('a', false, n * 60_000)).not.toBeNull(); opens.opened('a', `t${n}`, false) }
    expect(opens.take('a', false, 9 * 60_000)).toBeNull()
    opens.forget('t0')
    expect(opens.take('a', false, 9 * 60_000)).toEqual({ byUser: false })
  })

  it('gives a click three tabs, and counts more as the page\'s own', () => {
    const opens = new PageOpens()
    expect([1, 2, 3].map((at) => opens.take('a', true, at))).toEqual([{ byUser: true }, { byUser: true }, { byUser: true }])
    expect([4, 5, 6].map((at) => opens.take('a', true, at))).toEqual([{ byUser: false }, { byUser: false }, { byUser: false }])
    expect(opens.take('a', true, 7)).toBeNull()
    expect(opens.take('a', true, 2_500)).toEqual({ byUser: true })
  })
})
