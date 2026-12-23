import { randomBytes } from 'node:crypto'
import { createServer, type Server } from 'node:http'
import type { WebContents } from 'electron'
import { WebSocketServer, WebSocket } from 'ws'
import { isWebSocketFrame } from './endless-page'

export type TabProxy = {
  // The WebSocket address Playwright connects to (connectOverCDP); the token in its path is known
  // only to this process, and no HTTP route gives it out.
  endpoint: string
  close(): void
}

// What a page sends with a request comes with word of it, whole or, past this, not at all: with no
// limit a page sending large ones in a loop fills up the app.
const MAX_POST_DATA = 64 * 1024

type Frame = { id?: number; method?: string; params?: unknown; sessionId?: string }

// A CDP endpoint for one tab: Playwright sees a browser holding exactly that page, so it can
// drive the tab with its own protocol while the app's windows and other tabs stay out of reach.
// Browser-level methods are answered here; page-level ones go to the tab's debugger, child
// sessions (a cross-site frame) included. The app itself opens no debugging port.
export async function startTabProxy(webContents: WebContents): Promise<TabProxy> {
  const debug = webContents.debugger
  if (!debug.isAttached()) debug.attach('1.3')
  // Playwright takes a page's target to be its main frame, so the id must be Chromium's own.
  const real = await debug.sendCommand('Target.getTargetInfo')
  const targetId: string = real.targetInfo.targetId
  const rootSession = `antumi-tab-${webContents.id}`
  const token = randomBytes(16).toString('hex')
  let client: WebSocket | null = null
  const send = (frame: unknown) => {
    if (client?.readyState === WebSocket.OPEN) client.send(JSON.stringify(frame))
  }
  const targetInfo = () => ({
    targetId,
    type: 'page',
    title: webContents.getTitle(),
    url: webContents.getURL(),
    attached: true,
    canAccessOpener: false,
    browserContextId: 'antumi'
  })
  // The frames added while Playwright was connecting to a session, by session, until it has its
  // world made in every one that comes.
  const added = new Map<string, Set<string>>()
  const onMessage = (_event: unknown, method: string, params: unknown, sessionId?: string) => {
    // Nothing here reads them, and there may be a great many.
    if (isWebSocketFrame(method)) return
    if (method === 'Page.frameAttached') added.get(sessionId || rootSession)?.add((params as { frameId: string }).frameId)
    send({ method, params, sessionId: sessionId || rootSession })
  }
  debug.on('message', onMessage)

  // Playwright makes a world of its own in the frames there are as it connects, and has one made in
  // every page that comes after it asked for that. A frame added in between would have none, and
  // reading the page would wait for it without end.
  const worldInAdded = (sessionId: string, worldName: string) => {
    const frames = added.get(sessionId) ?? []
    added.delete(sessionId)
    for (const frameId of frames) debug.sendCommand('Page.createIsolatedWorld', { frameId, grantUniveralAccess: true, worldName }, sessionId === rootSession ? undefined : sessionId).catch(() => {})
  }

  const browserLevel = (id: number, method: string): void => {
    // Its opener can close a page while Playwright is still being told of it.
    if (webContents.isDestroyed()) {
      send({ id, error: { code: -32000, message: 'the tab is closed' } })
      return
    }
    switch (method) {
      case 'Browser.getVersion':
        send({ id, result: { protocolVersion: '1.3', product: `Chrome/${process.versions.chrome}`, revision: '', userAgent: webContents.getUserAgent(), jsVersion: process.versions.v8 } })
        return
      case 'Target.setAutoAttach':
        send({ id, result: {} })
        send({ method: 'Target.attachedToTarget', params: { sessionId: rootSession, targetInfo: targetInfo(), waitingForDebugger: false } })
        return
      case 'Target.getBrowserContexts':
        send({ id, result: { browserContextIds: [] } })
        return
      case 'Target.getTargets':
        send({ id, result: { targetInfos: [targetInfo()] } })
        return
      case 'Target.getTargetInfo':
        send({ id, result: { targetInfo: targetInfo() } })
        return
      case 'Browser.setDownloadBehavior':
      case 'Target.setDiscoverTargets':
      case 'Browser.close':
        send({ id, result: {} })
        return
      default:
        send({ id, error: { code: -32601, message: `${method} is not available on a Antumi tab` } })
    }
  }

  // No /json/version: it would hand the token to whoever asks, another local user or a page that
  // rebinds a name to 127.0.0.1. Playwright is given the WebSocket address itself.
  const server: Server = createServer((_request, response) => {
    response.statusCode = 404
    response.end()
  })
  const wss = new WebSocketServer({ noServer: true })
  let port = 0
  // A connection already on its way still arrives after the server is told to close.
  let closed = false
  server.on('upgrade', (request, socket, head) => {
    // Playwright sends no Origin; a browser always does. The Host must be the loopback address.
    const host = `127.0.0.1:${port}`
    if (closed || request.url !== `/devtools/browser/${token}` || request.headers.origin !== undefined || request.headers.host !== host) {
      socket.destroy()
      return
    }
    wss.handleUpgrade(request, socket, head, (ws) => {
      client?.close()
      client = ws
      ws.on('message', (data) => {
        let frame: Frame
        try {
          frame = JSON.parse(data.toString())
        } catch {
          return
        }
        const { id, method, params, sessionId } = frame
        if (id === undefined || !method) return
        if (!sessionId) {
          browserLevel(id, method)
          return
        }
        // Holding a crashed page to a size, as a screenshot does, takes the whole app down.
        if (method.startsWith('Emulation.') && webContents.isCrashed()) {
          send({ id, sessionId, error: { code: -32000, message: 'Target crashed' } })
          return
        }
        const worldName = method === 'Page.addScriptToEvaluateOnNewDocument' ? (params as { worldName?: string } | undefined)?.worldName : undefined
        if (method === 'Page.enable') added.set(sessionId, new Set())
        debug.sendCommand(method, method === 'Network.enable' ? { ...params as object, maxPostDataSize: MAX_POST_DATA } : params ?? {}, sessionId === rootSession ? undefined : sessionId).then(
          (result) => {
            send({ id, sessionId, result })
            if (worldName && !webContents.isDestroyed()) worldInAdded(sessionId, worldName)
          },
          (error: unknown) => {
            const message = error instanceof Error ? error.message : String(error)
            if (worldName) added.delete(sessionId)
            // A page's dialog is answered by the app (takePageDialogs) or gone with its page, which is no error.
            if (method === 'Page.handleJavaScriptDialog') send({ id, sessionId, result: {} })
            else send({ id, sessionId, error: { code: -32000, message } })
          }
        )
      })
      ws.on('close', () => {
        if (client === ws) client = null
      })
    })
  })
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => resolve())
  })
  port = addressOf(server).port
  return {
    endpoint: `ws://127.0.0.1:${port}/devtools/browser/${token}`,
    close: () => {
      if (closed) return
      closed = true
      debug.off('message', onMessage)
      client?.close()
      wss.close()
      server.close()
      try {
        if (debug.isAttached()) debug.detach()
      } catch {
        // The page is already gone.
      }
    }
  }
}

function addressOf(server: Server): { port: number } {
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('tab proxy has no port')
  return address
}
