import { EventEmitter } from 'node:events'
import type { WebContents } from 'electron'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { stopEndlessPage } from './endless-page'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

function watched() {
  const contents = Object.assign(new EventEmitter(), { debugger: new EventEmitter() })
  const stop = vi.fn()
  stopEndlessPage(contents as unknown as WebContents, stop)
  return { contents, stop }
}

it('stops a page that never lets up, by its titles, its console and its requests together', () => {
  const { contents, stop } = watched()
  for (let at = 0; at < 14_000; at++) {
    contents.emit('page-title-updated')
    contents.emit('console-message')
    contents.debugger.emit('message')
  }
  expect(stop).toHaveBeenCalledTimes(1)
})

it('leaves one alone that says a lot at once, or a lot for long', () => {
  const { contents, stop } = watched()
  for (let at = 0; at < 30_000; at++) contents.emit('console-message')
  for (let second = 0; second < 120; second++) {
    vi.advanceTimersByTime(1000)
    for (let at = 0; at < 4_000; at++) contents.debugger.emit('message')
  }
  expect(stop).not.toHaveBeenCalled()
})
