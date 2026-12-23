import { EventEmitter } from 'node:events'
import { describe, expect, it, vi } from 'vitest'
import type { Page } from 'playwright-core'
import { pageToCome, TabRegistry, type TabAttachment } from './tabs'

// Only what the registry reads of a page.
class FakePage extends EventEmitter {
  closed = false
  constructor(private href = 'about:blank', private name = '') {
    super()
  }
  url() {
    return this.href
  }
  async title() {
    return this.name
  }
  isClosed() {
    return this.closed
  }
  mainFrame() {
    return this
  }
  go(href: string, name: string) {
    this.href = href
    this.name = name
    this.emit('request', { isNavigationRequest: () => true, frame: () => this, method: () => 'GET', url: () => href, resourceType: () => 'document' })
    this.emit('framenavigated', this)
    this.emit('load')
  }
  moveTo(href: string) {
    this.href = href
    this.emit('framenavigated', this)
  }
  close() {
    this.closed = true
    this.emit('close')
  }
  asPage(): Page {
    return this as unknown as Page
  }
}

const attachment: TabAttachment = { close: async () => {}, setViewport: async () => {} }

describe('TabRegistry', () => {
  it('keeps a conversation\'s tabs apart from another\'s and marks the one last used', () => {
    const registry = new TabRegistry(() => {})
    const a = registry.add('conv-a', new FakePage().asPage(), attachment)
    const b = registry.add('conv-a', new FakePage().asPage(), attachment)
    registry.add('conv-b', new FakePage().asPage(), attachment)
    expect(registry.ofConversation('conv-a').map((tab) => tab.id)).toEqual([a.id, b.id])
    expect(registry.describe(a).active).toBe(false)
    expect(registry.describe(b).active).toBe(true)
    registry.touch(a)
    expect(registry.describe(a).active).toBe(true)
    expect(registry.size).toBe(3)
  })

  it('follows the page through a navigation and forgets it when it closes', async () => {
    const changes: number[] = []
    const registry = new TabRegistry(() => changes.push(registry.size))
    const page = new FakePage()
    const tab = registry.add('conv', page.asPage(), attachment)
    page.go('https://example.com/', 'Example')
    expect(tab.loading).toBe(false)
    await new Promise((resolve) => setImmediate(resolve))
    expect(registry.describe(tab)).toMatchObject({ url: 'https://example.com/', title: 'Example', viewport: null })
    page.close()
    expect(() => registry.get(tab.id)).toThrow('标签页不存在')
    expect(registry.ofConversation('conv')).toEqual([])
    // Noticed twice, from the page and the view: the second is nothing.
    registry.remove(tab.id)
    expect(registry.size).toBe(0)
  })

  it('tells of a title at once, then of the last of many a few times a second', () => {
    vi.useFakeTimers()
    try {
      const told: string[] = []
      const registry: TabRegistry = new TabRegistry(() => { told.push(tab ? registry.describe(tab).title : '') })
      let tab: ReturnType<TabRegistry['add']> | null = null
      tab = registry.add('conv', new FakePage('https://example.com/').asPage(), attachment)
      told.length = 0
      for (let at = 0; at < 1000; at++) registry.titled(tab, `t${at}`)
      expect(told).toEqual(['t0'])
      vi.advanceTimersByTime(250)
      expect(told).toEqual(['t0', 't999'])
      vi.advanceTimersByTime(1000)
      registry.titled(tab, 'later')
      expect(told).toEqual(['t0', 't999', 'later'])
    } finally { vi.useRealTimers() }
  })

  it('closes a page Playwright has lost, along with its tab', () => {
    const close = vi.fn(async () => {})
    const registry = new TabRegistry(() => {})
    const page = new FakePage('https://example.com/')
    registry.add('conv', page.asPage(), { ...attachment, close })
    page.emit('close')
    expect(registry.all()).toEqual([])
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('says a page crashed until it goes somewhere', () => {
    const registry = new TabRegistry(() => {})
    const tab = registry.add('conv', new FakePage('https://example.com/').asPage(), attachment)
    registry.crash(tab)
    expect(registry.describe(tab)).toMatchObject({ crashed: true, loading: false, url: 'https://example.com/' })
  })

  it('stops saying a page loads once its load ends without one, heard of before it or after', () => {
    const registry = new TabRegistry(() => {})
    const page = new FakePage('https://example.com/')
    let loading = true
    let leaving = false
    const tab = registry.add('conv', page.asPage(), { ...attachment, loading: () => loading, leaving: () => leaving })
    const asked = () => page.emit('request', { isNavigationRequest: () => true, frame: () => page, method: () => 'GET', url: () => 'https://example.com/file', resourceType: () => 'document' })
    asked()
    expect(tab.loading).toBe(true)
    registry.stoppedLoading(tab)
    expect(tab.loading).toBe(false)
    loading = false
    asked()
    expect(tab.loading).toBe(false)
    // Told of the old page's load only once its handler has gone on to a slow one.
    loading = true
    leaving = true
    asked()
    page.emit('load')
    expect(tab.loading).toBe(true)
    // A frame it still loads is not another page.
    leaving = false
    page.emit('load')
    expect(tab.loading).toBe(false)
  })

  it('knows whether to load its page again would send a form', () => {
    const registry = new TabRegistry(() => {})
    const page = new FakePage()
    const tab = registry.add('conv', page.asPage(), attachment)
    const ask = (href: string, method: string) => page.emit('request', { isNavigationRequest: () => true, frame: () => page, method: () => method, url: () => href, resourceType: () => 'document' })
    expect(tab.byForm).toBeNull()
    page.go('https://shop.example/cart', '')
    expect(tab.byForm).toBe(false)
    ask('https://shop.example/pay', 'POST')
    // Not there yet; an address the page gives itself meanwhile is still of the cart.
    page.emit('framenavigated', page)
    expect(tab.byForm).toBe(false)
    page.moveTo('https://shop.example/pay#done')
    expect(tab.byForm).toBe(true)
    ask('https://shop.example/slow', 'GET')
    page.moveTo('https://shop.example/pay#more')
    expect(tab.byForm).toBe(true)
    // Led on elsewhere, which is what would be loaded again.
    ask('https://shop.example/pay', 'POST')
    ask('https://shop.example/paid', 'GET')
    page.moveTo('https://shop.example/paid')
    expect(tab.byForm).toBe(false)
  })

  it('reads the console since the last navigation when asked', () => {
    const registry = new TabRegistry(() => {})
    const page = new FakePage()
    const tab = registry.add('conv', page.asPage(), attachment)
    page.emit('console', { type: () => 'log', text: () => 'before' })
    page.go('https://example.com/', '')
    page.emit('console', { type: () => 'error', text: () => 'after' })
    page.emit('pageerror', new Error('boom'))
    expect(registry.console(tab, true).messages.map((entry) => entry.text)).toEqual(['after'])
    expect(registry.console(tab, false).messages.map((entry) => entry.text)).toEqual(['before', 'after'])
    expect(registry.console(tab, true).errors).toEqual(['boom'])
  })

  it('has a page still to come as a tab from the start, and the real one in its place later', async () => {
    const registry = new TabRegistry(() => {})
    const contents = { gone: false, href: '', isDestroyed() { return this.gone }, getURL() { return this.href }, getTitle: () => 'Paid' }
    const tab = registry.add('conv-a', pageToCome(contents, 'https://shop.example/pay'), attachment)
    expect(tab.toCome).toBe(true)
    // A blank page its opener may write in, so never by the address it waits for.
    expect(registry.describe(tab)).toMatchObject({ url: 'about:blank', waitingFor: 'https://shop.example/pay' })
    await registry.refreshTitle(tab)
    expect(registry.describe(tab).title).toBe('')
    expect(registry.ofConversation('conv-a')).toEqual([tab])
    contents.href = 'https://shop.example/done'
    expect(registry.describe(tab).url).toBe('https://shop.example/done')
    expect(registry.describe(tab).waitingFor).toBeUndefined()
    const page = new FakePage('https://shop.example/done', 'Paid')
    registry.replacePage(tab, page.asPage(), true)
    expect(tab).toMatchObject({ toCome: false, loading: true })
    page.emit('load')
    await expect.poll(() => registry.describe(tab)).toMatchObject({ title: 'Paid', loading: false })
    page.close()
    expect(registry.size).toBe(0)
    const lost = registry.add('conv-a', pageToCome(contents, 'https://shop.example/pay'), attachment)
    contents.gone = true
    expect(() => registry.get(lost.id)).toThrow('标签页不存在')
  })

  it('never leaves one document\'s title over the address of the next', async () => {
    const registry = new TabRegistry(() => {})
    let answer: (title: string) => void = () => {}
    const page = new FakePage('https://evil.example/', 'Call this number')
    const tab = registry.add(null, page.asPage(), attachment)
    await registry.refreshTitle(tab)
    expect(registry.describe(tab).title).toBe('Call this number')
    page.title = () => new Promise((resolve) => { answer = resolve })
    const late = registry.refreshTitle(tab)
    const stale = answer
    registry.moved(tab)
    expect(registry.describe(tab).title).toBe('')
    stale('Call this number')
    await late
    expect(registry.describe(tab).title).toBe('')
    registry.titled(tab, 'Bank')
    expect(registry.describe(tab).title).toBe('Bank')
  })

  it('goes by the app\'s own word for where it is while DevTools has the page', () => {
    const registry = new TabRegistry(() => {})
    const tab = registry.add(null, new FakePage('https://one.example/').asPage(), { ...attachment, address: () => 'https://two.example/' })
    expect(registry.describe(tab).url).toBe('https://one.example/')
    registry.setDebugging(tab, true)
    expect(registry.describe(tab).url).toBe('https://two.example/')
  })

  it('keeps what the page\'s dialogs said, those nobody saw for the agent', () => {
    const registry = new TabRegistry(() => {})
    const tab = registry.add(null, new FakePage().asPage(), attachment)
    registry.noteDialog(tab, { kind: 'confirm', text: 'Delete\nit?' }, true, true)
    expect(tab.dialogCount).toBe(0)
    for (let i = 0; i < 7; i++) registry.noteDialog(tab, { kind: 'alert', text: String(i) }, false, false)
    expect(tab).toMatchObject({ dialogCount: 7, dialogs: ['alert("2")', 'alert("3")', 'alert("4")', 'alert("5")', 'alert("6")'] })
    expect(registry.console(tab, false).messages[0]).toMatchObject({ level: 'dialog', text: 'confirm("Delete\\nit?") → true' })
  })

  it('carries the size a tab is held at', () => {
    const registry = new TabRegistry(() => {})
    const tab = registry.add(null, new FakePage().asPage(), attachment, { width: 390, height: 844 })
    expect(registry.describe(tab).viewport).toEqual({ width: 390, height: 844 })
    registry.setViewport(tab, null)
    expect(registry.describe(tab).viewport).toBeNull()
  })
  it('keeps a native page through a debugger disconnect and reconnects it under the same owner and id', () => {
    const registry = new TabRegistry(() => {})
    const original = new FakePage('https://example.com/', 'Checkout')
    const tab = registry.add(null, original.asPage(), attachment)
    registry.share(tab, 'conv')
    registry.setDebugging(tab, true)
    original.close()
    expect(registry.get(tab.id)).toBe(tab)
    const resumed = new FakePage('https://example.com/', 'Checkout')
    registry.replacePage(tab, resumed.asPage())
    expect(registry.describe(tab)).toMatchObject({ id: tab.id, conversationId: 'conv', userOwned: true, debugging: false })
    registry.share(tab, null)
    expect(registry.ofConversation('conv')).toEqual([])
    expect(registry.get(tab.id).page).toBe(resumed.asPage())
    resumed.close()
    expect(registry.size).toBe(0)
  })

  it('tells of a permission refused while the user\'s tab is shared, until it is shared anew or taken back', () => {
    const changes: number[] = []
    const registry = new TabRegistry(() => changes.push(1))
    const tab = registry.add(null, new FakePage('https://example.com/', 'Call').asPage(), attachment)
    expect(registry.describe(tab)).not.toHaveProperty('permissionRefused')
    registry.share(tab, 'conv')
    const before = changes.length
    registry.refusePermission(tab)
    registry.refusePermission(tab)
    expect(changes.length).toBe(before + 1)
    expect(registry.describe(tab)).toMatchObject({ permissionRefused: true })
    registry.share(tab, null)
    expect(registry.describe(tab)).not.toHaveProperty('permissionRefused')
  })

  it('remembers a tab was shared once sharing stops: the page the agent left may ask in the user\'s name', () => {
    const registry = new TabRegistry(() => {})
    const tab = registry.add(null, new FakePage('https://example.com/', 'Call').asPage(), attachment)
    expect(tab.wasShared).toBe(false)
    registry.share(tab, 'conv')
    registry.share(tab, null)
    expect(tab.wasShared).toBe(true)
    registry.refusePermission(tab)
    expect(registry.describe(tab)).toMatchObject({ conversationId: null, permissionRefused: true })
  })
})
