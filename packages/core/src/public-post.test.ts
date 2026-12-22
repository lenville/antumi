import { EventEmitter } from 'node:events'
import { Readable } from 'node:stream'
import { afterEach, expect, it, vi } from 'vitest'
import { publicPost } from './public-post'
import { postOfflinePush } from './bridge-offline'

const { lookup, request } = vi.hoisted(() => ({ lookup: vi.fn(), request: vi.fn() }))
vi.mock('node:dns', () => ({ promises: { lookup } }))
vi.mock('node:https', () => ({ request }))
afterEach(() => { vi.resetAllMocks(); vi.useRealTimers() })

const url = new URL('https://push.example/topic')
const options = { headers: {}, readBody: true }
const letter = { endpoint: url.href, ticket: 'ticket', authorization: 'token', expiresAt: Infinity, body: 'AQID' }

function reply(statusCode: number, body = 'ok') {
  request.mockImplementationOnce((_url, _options, respond) => Object.assign(new EventEmitter(), {
    end: () => respond(Object.assign(Readable.from([body]), { statusCode, headers: { location: 'https://127.0.0.1' } }))
  }))
}

it('refuses private resolutions and IP literals before opening a socket', async () => {
  lookup.mockResolvedValue([{ address: '127.0.0.1', family: 4 }, { address: 'fd12::1', family: 6 }])
  expect(await publicPost(url, Buffer.alloc(0), options)).toBe(false)
  expect(await publicPost(new URL('https://[::1]/'), Buffer.alloc(0), options)).toBe(false)
  expect(await postOfflinePush(letter, () => false)).toBe(false)
  expect(request).not.toHaveBeenCalled()
})

it('pins the checked address, keeps the TLS hostname and never follows a redirect', async () => {
  lookup.mockResolvedValue([{ address: '10.0.0.4', family: 4 }, { address: '8.8.8.8', family: 4 }])
  reply(302)
  expect(await publicPost(url, Buffer.alloc(0), options)).toMatchObject({ status: 302 })
  expect(request).toHaveBeenCalledTimes(1)
  expect(request).toHaveBeenCalledWith(url, expect.objectContaining({ agent: false, method: 'POST' }), expect.any(Function))
  const done = vi.fn()
  request.mock.calls[0]?.[1].lookup('', {}, done)
  expect(done).toHaveBeenCalledWith(null, '8.8.8.8', 4)
  reply(307)
  expect(await postOfflinePush(letter, () => false)).toBe(false)
  reply(201)
  expect(await postOfflinePush(letter, () => false)).toBe(true)
  expect(request.mock.calls[2]?.[1].headers).toMatchObject({ Authorization: 'token', 'Content-Length': 3, TTL: '120' })
  reply(200)
  expect(await publicPost(url, Buffer.alloc(0), options)).toMatchObject({ body: 'ok' })
})

it('shares the timeout across DNS and sending, keeping uncertain delivery distinct', async () => {
  vi.useFakeTimers()
  lookup.mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve([{ address: '8.8.8.8', family: 4 }]), 8000)))
  const destroy = vi.fn()
  request.mockReturnValue(Object.assign(new EventEmitter(), { end() {}, destroy }))
  const pending = postOfflinePush(letter, () => false)
  await vi.advanceTimersByTimeAsync(10_000)
  expect(await pending).toBeNull()
  expect(destroy).toHaveBeenCalledOnce()
})
