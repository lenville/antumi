import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { reworkCommentsReader, REWORK_READ_RETRY_MS } from './source-rework-comments'

let synced: boolean
let refresh: ReturnType<typeof vi.fn<() => Promise<never>>>
let looks: number
let waiting: boolean
let read: ReturnType<typeof reworkCommentsReader>

beforeEach(() => {
  vi.useFakeTimers()
  synced = false; looks = 0; waiting = true
  refresh = vi.fn<() => Promise<never>>().mockResolvedValue(undefined as never)
  // As SourceFixService.refreshSeen: what waits on the user is asked for again.
  read = reworkCommentsReader({ updates: () => ({ pending: () => ({ synced, problem: null, comments: {}, shown: [] }), refresh }), seen: () => { looks++; if (waiting) read({ id: 'one' }, 0) } })
})
afterEach(() => { vi.useRealTimers() })

it('reads once and waits longer each time where a read brings nothing, leaving everything else its turn', async () => {
  expect(read({ id: 'one' }, 0)?.synced).toBe(false)
  await vi.advanceTimersByTimeAsync(0)
  expect(refresh).toHaveBeenCalledTimes(1)
  expect(looks).toBe(1)
  let reads = 1
  for (const wait of [...REWORK_READ_RETRY_MS, REWORK_READ_RETRY_MS.at(-1)!]) {
    await vi.advanceTimersByTimeAsync(wait - 1)
    expect(refresh).toHaveBeenCalledTimes(reads)
    await vi.advanceTimersByTimeAsync(1)
    expect(refresh).toHaveBeenCalledTimes(++reads)
  }
})

it('reads at once when the user looks, and no more once it is read or no longer waited for', async () => {
  read({ id: 'one' }, 0)
  await vi.advanceTimersByTimeAsync(0)
  synced = false
  read({ id: 'one' }, 0); read({ id: 'one' }, 0)
  expect(refresh).toHaveBeenCalledTimes(2)
  await vi.advanceTimersByTimeAsync(0)
  synced = true
  read({ id: 'one' }, 0)
  expect(vi.getTimerCount()).toBe(0)
  synced = false
  read({ id: 'one' }, 0)
  await vi.advanceTimersByTimeAsync(0)
  waiting = false
  await vi.advanceTimersByTimeAsync(3_600_000)
  expect(refresh).toHaveBeenCalledTimes(3)
})
