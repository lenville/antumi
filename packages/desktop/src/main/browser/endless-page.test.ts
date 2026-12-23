import { EventEmitter } from 'node:events'
import type { WebContents } from 'electron'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { charsIn, stopEndlessPage } from './endless-page'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

function watched() {
  const contents = Object.assign(new EventEmitter(), { debugger: new EventEmitter() })
  const stop = vi.fn()
  stopEndlessPage(contents as unknown as WebContents, stop)
  return { contents, stop }
}

const line = { message: 'a line' }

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
  for (let at = 0; at < 100; at++) contents.emit('console-message', { message: 'x'.repeat(1_000_000) })
  expect(stop).not.toHaveBeenCalled()
  for (let at = 0; at < 100; at++) contents.emit('console-message', { message: 'x'.repeat(1_000_000) })
  expect(stop).toHaveBeenCalledTimes(1)
  expect(charsIn({ args: [{ value: 'four' }, { value: { deep: 'five.' } }], at: 1, none: null })).toBe(9)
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

it('lets a page place its window, not keep moving it', () => {
  const { contents, stop } = watched()
  const move = () => { const preventDefault = vi.fn(); contents.emit('content-bounds-updated', { preventDefault }); return preventDefault.mock.calls.length === 0 }
  expect(Array.from({ length: 12 }, move).filter(Boolean)).toHaveLength(10)
  vi.advanceTimersByTime(1000)
  expect(move()).toBe(true)
  for (let at = 0; at < 600; at++) move()
  expect(stop).toHaveBeenCalledTimes(1)
})
