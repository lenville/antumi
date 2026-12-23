import { EventEmitter } from 'node:events'
import type { WebContents } from 'electron'
import { afterEach, describe, expect, it } from 'vitest'
import { WebSocket } from 'ws'
import { startTabProxy, type TabProxy } from './tab-cdp-proxy'

class FakeDebugger extends EventEmitter {
  sent: { method: string; params: unknown; sessionId: string | undefined }[] = []
  attached = false
  isAttached() { return this.attached }
  attach() { this.attached = true }
  detach() { this.attached = false }
  async sendCommand(method: string, params?: unknown, sessionId?: string) {
    this.sent.push({ method, params, sessionId })
    return method === 'Target.getTargetInfo' ? { targetInfo: { targetId: 'main' } } : {}
  }
  frameAttached(frameId: string, sessionId = '') { this.emit('message', {}, 'Page.frameAttached', { frameId, parentFrameId: 'main' }, sessionId) }
  worlds() { return this.sent.filter(({ method }) => method === 'Page.createIsolatedWorld').map(({ params, sessionId }) => [(params as { frameId: string }).frameId, sessionId]) }
}

let proxy: TabProxy | null = null
let client: WebSocket | null = null
afterEach(() => {
  client?.close()
  proxy?.close()
})

async function connected() {
  const debug = new FakeDebugger()
  const contents = { id: 7, debugger: debug, isDestroyed: () => false, isCrashed: () => false } as unknown as WebContents
  proxy = await startTabProxy(contents)
  const socket = client = new WebSocket(proxy.endpoint)
  await new Promise((resolve, reject) => socket.once('open', resolve).once('error', reject))
  let last = 0
  const ask = (method: string, params: unknown = {}, sessionId = 'antumi-tab-7') => new Promise<void>((resolve) => {
    const id = ++last
    const heard = (data: unknown) => {
      if (JSON.parse(String(data)).id !== id) return
      socket.off('message', heard)
      resolve()
    }
    socket.on('message', heard)
    socket.send(JSON.stringify({ id, method, params, sessionId }))
  })
  return { debug, ask }
}

describe('startTabProxy', () => {
  it('gives a frame added while Playwright connects the world it reads the page through', async () => {
    const { debug, ask } = await connected()
    debug.frameAttached('before')
    await ask('Page.enable')
    debug.frameAttached('between')
    debug.frameAttached('unasked', 'child')
    await ask('Page.enable', {}, 'child')
    debug.frameAttached('of-another-site', 'child')
    await ask('Page.addScriptToEvaluateOnNewDocument', { source: '', worldName: 'utility' })
    debug.frameAttached('after')
    await ask('Page.addScriptToEvaluateOnNewDocument', { source: '', worldName: 'utility' })
    expect(debug.worlds()).toEqual([['between', undefined]])
    await ask('Page.addScriptToEvaluateOnNewDocument', { source: '', worldName: 'utility' }, 'child')
    expect(debug.worlds()).toEqual([['between', undefined], ['of-another-site', 'child']])
  })
})
