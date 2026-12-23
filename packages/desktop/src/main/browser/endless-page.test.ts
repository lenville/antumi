import { EventEmitter } from 'node:events'
import type { Rectangle, WebContents } from 'electron'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { charsIn, pageLookedUp, pageMayAsk, stopEndlessPage } from './endless-page'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

function watched(place?: (bounds: Rectangle) => void) {
  const contents = Object.assign(new EventEmitter(), { debugger: new EventEmitter(), isDestroyed: () => false })
  const stop = vi.fn()
  stopEndlessPage(contents as unknown as WebContents, stop, place)
  return { contents, stop }
}

const line = { message: 'a line', sourceId: 'http://a/b.js' }

it('stops a page that never lets up, by its titles, its icons, its console or its requests', () => {
  for (const tell of [
    ({ contents }: ReturnType<typeof watched>) => { contents.emit('page-title-updated'); contents.emit('page-favicon-updated', {}, ['data:,1']); contents.emit('console-message', line) },
    ({ contents }: ReturnType<typeof watched>) => { for (let at = 0; at < 3; at++) contents.debugger.emit('message', {}, 'Network.requestWillBeSent', { request: { url: 'https://a.test/' } }) }
  ]) {
    const page = watched()
    for (let at = 0; at < 14_000; at++) tell(page)
    expect(page.stop).toHaveBeenCalledTimes(1)
  }
})

it('counts a long message as many', () => {
  const { contents, stop } = watched()
  for (let at = 0; at < 100; at++) contents.emit('console-message', { message: 'x'.repeat(1_000_000), sourceId: '' })
  expect(stop).not.toHaveBeenCalled()
  for (let at = 0; at < 100; at++) contents.emit('console-message', { message: 'x'.repeat(1_000_000), sourceId: '' })
  expect(stop).toHaveBeenCalledTimes(1)
  expect(charsIn({ args: [{ value: 'four' }, { value: { deep: 'five.' } }], at: 1, none: null })).toBe(35)
})

it('leaves one alone that says a lot at once, or a lot for long', () => {
  const { contents, stop } = watched()
  // Each line is told of twice: by the page, and by the debugger.
  const says = () => { contents.emit('console-message', line); contents.debugger.emit('message', {}, 'Runtime.consoleAPICalled', { args: [{ value: 'a line' }] }) }
  for (let at = 0; at < 35_000; at++) says()
  for (let second = 0; second < 120; second++) {
    vi.advanceTimersByTime(1000)
    for (let at = 0; at < 4_000; at++) says()
  }
  expect(stop).not.toHaveBeenCalled()
})

it('counts all of a message, however many parts come first or how deep it is', () => {
  const headers = { ...Object.fromEntries(Array.from({ length: 2000 }, (_, at) => [`a${at}`, '1'])), zz: 'x'.repeat(1_000_000) }
  expect(charsIn({ request: { headers } })).toBe(1_010_906)
  let deep: unknown = 'x'.repeat(1000)
  for (let at = 0; at < 40; at++) deep = { parent: deep }
  expect(charsIn(deep)).toBe(1000 + 40 * 'parent'.length)
  expect(charsIn({ ['x'.repeat(1_000_000)]: '1' })).toBe(1_000_001)
  expect(charsIn(['a', ['b']])).toBe(2)
})

it('leaves a page alone that gets a lot over a WebSocket', () => {
  const { contents, stop } = watched()
  const frame = { response: { payloadData: 'x'.repeat(1_333_333) } }
  for (let at = 0; at < 400; at++) contents.debugger.emit('message', {}, 'Network.webSocketFrameReceived', frame)
  expect(stop).not.toHaveBeenCalled()
  for (let at = 0; at < 400; at++) contents.debugger.emit('message', {}, 'Network.webSocketFrameSent', frame)
  expect(stop).toHaveBeenCalledTimes(1)
})

it('lets a page place its window, not keep moving it, and leaves it where it last asked', () => {
  const place = vi.fn()
  const { contents, stop } = watched(place)
  const move = (x: number) => { const preventDefault = vi.fn(); contents.emit('content-bounds-updated', { preventDefault }, { x, y: 0, width: 400, height: 400 }); return preventDefault.mock.calls.length === 0 }
  expect(Array.from({ length: 70 }, (_, x) => move(x)).filter(Boolean)).toHaveLength(10)
  vi.advanceTimersByTime(1000)
  expect(place.mock.calls).toEqual([[{ x: 69, y: 0, width: 400, height: 400 }]])
  expect(move(1)).toBe(true)
  for (let second = 0; second < 20; second++) {
    for (let at = 0; at < 240; at++) move(at)
    vi.advanceTimersByTime(1000)
  }
  expect(stop).not.toHaveBeenCalled()
  for (let at = 0; at < 285; at++) move(at)
  expect(stop).toHaveBeenCalledTimes(1)
})

it('lets a page write to the clipboard a few times a second', () => {
  const { contents, stop } = watched()
  const asks = (permission: string) => pageMayAsk(contents as unknown as WebContents, permission)
  expect(Array.from({ length: 30 }, () => asks('clipboard-sanitized-write')).filter(Boolean)).toHaveLength(10)
  expect(asks('geolocation')).toBe(true)
  vi.advanceTimersByTime(1000)
  expect(asks('clipboard-sanitized-write')).toBe(true)
  for (let at = 0; at < 30; at++) pageLookedUp(contents as unknown as WebContents)
  vi.advanceTimersByTime(1000)
  expect(Array.from({ length: 10 }, () => asks('clipboard-sanitized-write')).every(Boolean)).toBe(true)
  for (let at = 0; at < 250; at++) asks('clipboard-sanitized-write')
  expect(stop).toHaveBeenCalledTimes(1)
  pageLookedUp(null)
})
