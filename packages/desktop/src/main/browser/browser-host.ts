import { mkdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { app, BrowserWindow, clipboard, dialog, Menu, net, screen, session, shell, WebContentsView, type BrowserWindowConstructorOptions, type DownloadItem, type Event, type HandlerDetails, type Session, type WebContents, type WindowOpenHandlerResponse } from 'electron'
import { type Browser, chromium, type Page } from 'playwright-core'
import { BROWSER_HOST_PROTOCOL_VERSION, writePrivateJson, type BrowserHostResult } from '@antumi/protocol/node'
import { BROWSER_VIEWPORT, normalizeBrowserUrl, type BrowserNavigateTo, type BrowserStatus, type BrowserViewport } from '@antumi/protocol'
import * as actions from './actions'
import { overdue, withinDeadline } from './action-deadline'
import { HostError } from './host-error'
import { HostGate } from './host-gate'
import { startHostServer, type HostServer } from './host-server'
import { startTabProxy, type TabProxy } from './tab-cdp-proxy'
import { askingOnce, guardTabPermissions, type TabPermissionAsk } from './tab-permissions'
import { pageToCome, TabRegistry, type Tab } from './tabs'
import { chromeUserAgent, mobileClientHints, mobileRequestHeaders, mobileUserAgent, siteUserAgent, type SiteUserAgent } from './user-agent'
import { applyDevice, applyViewport, deviceOf } from './viewport'
import type { WindowSlot } from './window-slot'
import { bindBrowserShortcuts } from './browser-shortcuts'
import { browserContextMenuTemplate, type BrowserContextMenuLabels } from './browser-context-menu'
import { BrowserCapture } from './browser-capture'
import { BrowserDownloads, type DownloadMirror } from './browser-downloads'
import { OPENED_BY_INPUT_MS, USER_INPUT, UserInputs } from './user-input'
import { TabDialogs, takePageDialogs } from './page-dialogs'
import { pluginSessionRequest } from './plugin-session-request'
import { followingCredit, openCredit, type OpenCredit, PageOpens, type TakenOpen } from './page-opens'
import { stopEndlessPage } from './endless-page'
import { mayResendForm } from './form-answer'
import { opensAsPopup, popupTitle, popupWindowOptions, POPUPS_PER_TAB, PAGE_DIALOGS } from './popup-window'

// One session for every tab: cookies and logins outlive the app, apart from its own UI's.
const PARTITION = 'persist:antumi-browser'
// Longer than the gate's wait, so a navigation held for the user is not a timeout.
const NAVIGATION_TIMEOUT_MS = 35_000
// A page Chromium made for what another opened, on its way to url by itself.
type MadePage = { contents: WebContents; url: string }
// How long a tab whose answer was no page waits for what it was instead.
const NO_PAGE_MS = 1_000
const RETITLE_MS = 100
// What is said of a load that brought no page.
const NO_PAGE = 'net::ERR_ABORTED'
const PAGE_CRASHED = '页面已停止（崩溃或占用过多资源），重新加载或打开别的网页后再继续'
// What an address opened on a crashed tab answers when another was asked for before it was back.
const SUPERSEDED = '标签页已经去了别的地址'
// The debugger's word that the page crashed, which it may have before the page's own isCrashed().
const CRASHED_MEANWHILE = /Target crashed/i
// How often a page that is not to come any more is called off, until it is or has come.
const CALLED_OFF_POLL_MS = 20
// How soon after a reload another is taken for the same one.
const SAME_RELOAD_MS = 2_000
// Chromium's code for a navigation called off, which leaves the page as it was.
const ERR_ABORTED = -3
const READY: BrowserStatus = { state: 'ready', running: true }

type Navigation = BrowserHostResult<'navigate'>

// Requests that may need another name: Google's, and what its sign-in loads from elsewhere.
const GOOGLE_REQUESTS = ['*://google.com/*', '*://*.google.com/*', '*://accounts.youtube.com/*', '*://*.gstatic.com/*', '*://*.googleusercontent.com/*']

// A session's names for itself, one a siteUserAgent. A tab's pages take theirs through
// followSiteUserAgent; requests to Google say Chrome here, and every request from a tab on Google's
// sign-in says Android, so a page never contradicts itself. Set up once a session: Electron keeps
// one header listener per session.
const sessionAgents = new WeakMap<Session, Record<SiteUserAgent, string>>()
function siteUserAgents(target: Session): Record<SiteUserAgent, string> {
  const known = sessionAgents.get(target)
  if (known) return known
  const own = target.getUserAgent()
  const agents = { own, chrome: chromeUserAgent(own, process.versions.chrome), android: mobileUserAgent(process.versions.chrome, true) }
  sessionAgents.set(target, agents)
  const hints = mobileClientHints(process.versions.chrome, true)
  target.webRequest.onBeforeSendHeaders({ urls: GOOGLE_REQUESTS }, (request, callback) => {
    if (request.webContents?.getUserAgent() === agents.android) callback({ requestHeaders: mobileRequestHeaders(request.requestHeaders, agents.android, hints) })
    else if (siteUserAgent(request.url) !== 'own') callback({ requestHeaders: { ...request.requestHeaders, 'User-Agent': agents.chrome } })
    else callback({})
  })
  return agents
}

// What a page reads as navigator.userAgent follows the site it is on, set as each navigation starts.
// A redirect across that line (V2EX's 「Sign in with Google」) is started again instead: changing
// the user agent mid-redirect trips a Chromium check that takes the whole app down, and changing
// it once the redirect is under way makes Chromium reload the page it came from.
// heldAtSize: whether the tab is held at a phone's or a tablet's size, which already passes for
// Android (applyViewport) and keeps doing so.
function followSiteUserAgent(contents: WebContents, heldAtSize: () => boolean): void {
  const agents = siteUserAgents(contents.session)
  const become = (agent: string) => {
    const wasAndroid = contents.getUserAgent() === agents.android
    contents.setUserAgent(agent)
    // navigator.userAgentData, which only the debugger sets.
    if ((agent !== agents.android && !wasAndroid) || heldAtSize() || !contents.debugger.isAttached()) return
    void contents.debugger.sendCommand('Emulation.setUserAgentOverride', agent === agents.android
      ? { userAgent: agent, platform: 'Linux armv8l', userAgentMetadata: mobileClientHints(process.versions.chrome, true) }
      : { userAgent: '' }).catch(() => {})
  }
  contents.on('did-start-navigation', (details) => {
    if (!details.isMainFrame || details.isSameDocument) return
    const agent = agents[siteUserAgent(details.url)]
    if (contents.getUserAgent() !== agent) become(agent)
  })
  contents.on('will-redirect', (details) => {
    const agent = agents[siteUserAgent(details.url)]
    if (!details.isMainFrame || contents.getUserAgent() === agent) return
    details.preventDefault()
    setImmediate(() => {
      if (contents.isDestroyed()) return
      become(agent)
      contents.loadURL(details.url).catch(() => {})
    })
  })
}

// Electron's own asks whether to send a form again, which nobody would answer; the debugger's does not.
function reloadCrashed(contents: WebContents): void {
  try {
    if (!contents.debugger.isAttached()) contents.debugger.attach('1.3')
    void contents.debugger.sendCommand('Page.reload').catch(() => {})
  } catch {
    // DevTools has the page.
    contents.reload()
  }
}

export type BrowserHost = {
  server: HostServer
  viewOf(tabId: string): WebContentsView | null
  viewportOf(tabId: string): BrowserViewport | null
  // The panel has put a tab on show, in this window or another: it is told what the tab's page asks.
  shown(tabId: string): void
  // The user's answer to a page's dialog; stop: and to any more of them.
  answerDialog(tabId: string, id: number, ok: boolean, stop: boolean): void
  shutdown(): Promise<void>
}

// The browser host, in the app: tabs are WebContentsViews, driven for the agent through Playwright
// over each tab's own CDP proxy, and shown to the user by the window slot. Core connects over the
// host server, finding it through the host file, and keeps every policy; this only does.
// confirmLeave: asks the user, there and then, whether to leave a page that asks before it is left.
// remote: when the backend runs on a server (docs/REMOTE.md 内置浏览器), where tabs go out, so a page
// reaches what that machine does, its localhost included (plugin pages keep this machine's way
// out), and how a finished download is put there for core to read.
export type BrowserServer = { proxy: string | null; mirror: DownloadMirror | null }

// askPermission: asks the user whether a page in a tab they opened may use what it asks for (the
// camera, the location, another app); a tab an agent opened is answered no without asking.
export async function startBrowserHost(slot: WindowSlot, hostFile: string, confirmLeave: () => boolean, remote: BrowserServer | null, label: BrowserContextMenuLabels, askPermission: TabPermissionAsk | null = null): Promise<BrowserHost> {
  const tabSession = session.fromPartition(PARTITION)
  // Chromium sends loopback addresses past any proxy unless told not to.
  if (remote?.proxy) await tabSession.setProxy({ proxyRules: remote.proxy, proxyBypassRules: '<-loopback>' })
  siteUserAgents(tabSession)
  const views = new Map<string, WebContentsView>()
  const captures = new Map<string, BrowserCapture>()
  const pluginPartitions = new Map<string, string>()
  const pluginRequests = new Map<string, Set<AbortController>>()
  // Windows the user opened from a page (a sign-in's popup), by the tab that opened them. They are
  // not tabs: the agent's tools never see them, they belong to the tab at the site gate, and they
  // close with it.
  type Popup = { window: BrowserWindow; contentsId: number; tab: Tab }
  const popups = new Map<number, Popup>()
  const popupsOfTab = new Map<string, Set<Popup>>()
  let server: HostServer | null = null
  let closing = false

  const registry = new TabRegistry(() => server?.emit({ event: 'tabs', tabs: registry.list() }))
  const downloads = new BrowserDownloads(path.join(app.getPath('downloads'), 'Antumi'), (downloads) => server?.emit({ event: 'downloads', downloads }), remote?.mirror ?? null)
  const tabOf = (webContentsId: number) => registry.all().find((tab) => views.get(tab.id)?.webContents.id === webContentsId) ?? null
  // A popup's download is the tab's that opened it.
  const openerOf = (webContentsId: number) => popups.get(webContentsId)?.tab ?? null
  const downloadTabOf = (webContentsId: number) => tabOf(webContentsId) ?? openerOf(webContentsId)
  const onDownload = (event: Event, item: DownloadItem, contents: WebContents | null) => {
    // Null once the page it came to is gone. Left to itself, a download nobody took asks the user
    // where to put it.
    const tab = contents && downloadTabOf(contents.id)
    if (tab) downloads.start(item, tab)
    else event.preventDefault()
  }
  const downloading = new Set<Session>()
  const takeDownloads = (from: Session) => {
    if (downloading.has(from)) return
    downloading.add(from)
    from.on('will-download', onDownload)
  }
  takeDownloads(tabSession)
  const tabDialogs = new TabDialogs((state) => slot.sendToRenderer('antumi:browser-dialog', state))
  // Tabs whose page the user chose to stay on when last asked: a page that keeps trying to leave is
  // held there unasked, until they do something with it or another page is there.
  const stayed = new Set<string>()
  // How often leaving each tab's page was called off by the user's word, given then or before.
  const held = new Map<string, number>()
  // Tabs being opened, not yet in the registry: what closes their conversation's tabs, their
  // plugin's or all of them closes these too.
  type Opening = { openerId: string | null; conversationId: string | null; userOwned: boolean; partition: string; dropped: boolean }
  const opening = new Set<Opening>()
  // Tabs made for a form a page sent, by the tab it was in.
  const openedBy = new Map<string, string>()
  const drop = (which: (each: Opening) => boolean) => { for (const each of opening) if (which(each)) each.dropped = true }
  // Asked only in a tab the user opened and has never shared, and granted only if it still is one
  // once they answer: sharing it while the question waited takes the answer back.
  const asked = askPermission && askingOnce(askPermission)
  const askable = (contents: WebContents) => {
    const tab = tabOf(contents.id)
    return tab?.userOwned === true && tab.conversationId === null && !tab.wasShared ? tab : null
  }
  const isPopup = (contents: WebContents) => popups.has(contents.id)
  guardTabPermissions(tabSession, isPopup, asked && ((contents, request) => {
    if (askable(contents)) return asked(contents, request).then((allowed) => allowed && askable(contents) !== null)
    const tab = tabOf(contents.id)
    if (tab?.userOwned) registry.refusePermission(tab)
    return Promise.resolve(false)
  }))
  const gate = new HostGate((webContentsId) => {
    const tab = tabOf(webContentsId)
    if (tab) return tab
    const opener = openerOf(webContentsId)
    return opener ? { id: opener.id, conversationId: opener.conversationId, popup: true } : null
  }, (check) => server?.emit({ event: 'hostCheck', ...check }))
  // Tabs an agent's action is at work in: its clicks and keys reach the page as the user's do,
  // and are not to be told to core as the user taking the tab. Each with the action's number.
  const agentActing = new Map<string, number>()
  let actionCount = 0
  // The agent's last click and last key in each tab, with what each may still open: a link may open
  // its tab only once a request it made is answered.
  type AgentInput = { until: number; credit: OpenCredit }
  const agentClicks = new Map<string, AgentInput>()
  const agentKeys = new Map<string, AgentInput>()
  const agentCredit = (tabId: string, at: number) =>
    [agentClicks.get(tabId), agentKeys.get(tabId)].find((input) => input && at < input.until && input.credit.left > 0)?.credit ?? null
  const userInputs = new UserInputs()
  const pageOpens = new PageOpens()
  // The agent's clicks wait on an element being visible and still, which a resting tab never is:
  // while any of the agent's calls is on it, it lays out, paints and runs its frames. A call past
  // its deadline lets the tab rest again even though its input may still be pending.
  const awake = new Map<string, number>()
  // What is done to a tab from outside its page, and has to be done whatever the page asks: a dialog
  // waiting for the user holds the page still, and with it whatever Playwright is asked of it.
  const handled = new Map<string, number>()
  const unasked = async <T>(tabId: string, run: () => Promise<T>): Promise<T> => {
    handled.set(tabId, (handled.get(tabId) ?? 0) + 1)
    tabDialogs.dismiss(tabId)
    try { return await run() }
    finally {
      const left = (handled.get(tabId) ?? 1) - 1
      if (left > 0) handled.set(tabId, left)
      else handled.delete(tabId)
    }
  }
  const asksUser = (tabId: string) => !closing && slot.shownTabId() === tabId && !awake.has(tabId) && !handled.has(tabId)
  // Tabs the user did something in, or was asked to go somewhere from outside the page, since their
  // page last changed: where they go next is not the page's doing.
  const touched = new Set<string>()
  const keepAwake = async <T>(tabId: string, run: () => Promise<T>): Promise<T> => {
    const view = views.get(tabId)
    const contents = view?.webContents
    awake.set(tabId, (awake.get(tabId) ?? 0) + 1)
    contents?.setBackgroundThrottling(false)
    // Nothing can be done with a page that waits for an answer.
    tabDialogs.dismiss(tabId)
    if (view) slot.wake(view)
    try {
      return await withinDeadline(run())
    } finally {
      const left = (awake.get(tabId) ?? 1) - 1
      if (left > 0) awake.set(tabId, left)
      else {
        awake.delete(tabId)
        if (contents && !contents.isDestroyed()) contents.setBackgroundThrottling(true)
        if (view && views.has(tabId)) slot.rest(view)
      }
    }
  }

  const forget = (tab: Tab) => {
    for (const popup of [...(popupsOfTab.get(tab.id) ?? [])]) if (!popup.window.isDestroyed()) popup.window.destroy()
    popupsOfTab.delete(tab.id)
    const view = views.get(tab.id)
    if (view) slot.release(view)
    views.delete(tab.id)
    pluginPartitions.delete(tab.id)
    awake.delete(tab.id)
    captures.delete(tab.id)
    stayed.delete(tab.id)
    held.delete(tab.id)
    openedBy.delete(tab.id)
    touched.delete(tab.id)
    tabDialogs.forget(tab.id)
    slot.tabClosed(tab.id)
    registry.remove(tab.id)
  }

  // The user clicking or typing in a tab's page, or in a popup's of it, takes the tab, as navigating
  // it from the panel does: where it goes then is theirs to say, and the agent waits. Scrolling to
  // read does not. Mouse and keys are heard before they reach the page, which is also where those in
  // another site's frame are: 'input-event' tells only of the page's own.
  const watchInput = (tab: Tab, contents: WebContents) => {
    const heard = (type: string) => {
      if (USER_INPUT.has(type) && !agentActing.has(tab.id)) { stayed.delete(tab.id); touched.add(tab.id) }
      if (userInputs.note(tab.id, type, agentActing.has(tab.id), Date.now())) server?.emit({ event: 'userInput', tabId: tab.id })
    }
    contents.on('before-mouse-event', (_event, mouse) => heard(mouse.type))
    contents.on('before-input-event', (event, input) => {
      if (event.defaultPrevented) return
      heard(input.type)
      userInputs.key(tab.id, input, agentActing.has(tab.id), Date.now())
    })
    contents.on('input-event', (_event, input) => { if (input.type === 'gestureTap') heard(input.type) })
  }

  // The window a user's click asked a page to open for it, on the session of the tab that opened
  // it, and remembered so the site gate still asks about where it goes and it goes when the tab
  // does. A page inside it treats its input as the tab's, and opens its own popups the same way.
  const openPopup = (tab: Tab, opener: WebContents, features: string, inherited: BrowserWindowConstructorOptions, taken: TakenOpen): BrowserWindow => {
    const parent = BrowserWindow.fromWebContents(opener)
    const anchor = parent && !parent.isDestroyed() ? parent.getBounds() : null
    const workArea = screen.getDisplayMatching(anchor ?? { x: 0, y: 0, width: 0, height: 0 }).workArea
    const popup = new BrowserWindow({
      ...popupWindowOptions({
        inherited,
        features,
        parent: anchor,
        workArea,
        partition: pluginPartitions.get(tab.id) ?? PARTITION
      }),
      // A child of the window it came from, so it sits above the app and goes with it when the
      // window is closed (e.g. a split browser panel put back in the main window).
      ...(parent && !parent.isDestroyed() ? { parent } : {})
    })
    const contents = popup.webContents
    contents.setUserAgent(opener.getUserAgent())
    followSiteUserAgent(contents, () => deviceOf(tab.viewport) !== 'desktop')
    contents.setWindowOpenHandler((details) => opensFromPage(tab, contents, details))
    watchInput(tab, contents)
    // The title bar is Antumi's word for where the window is, never the page's: a page naming its own
    // could pass for another program's prompt. One whose page has crashed keeps the name it had: there
    // is no frame left to read.
    const retitle = () => {
      if (popup.isDestroyed() || contents.isDestroyed() || contents.isCrashed()) return
      const bounds = popup.getBounds()
      const area = screen.getDisplayMatching(bounds).workArea
      const { title, minWidth } = popupTitle(contents.mainFrame, bounds.width)
      const least = Math.min(minWidth, area.width)
      popup.setMinimumSize(least, popup.getMinimumSize()[1] ?? 0)
      popup.setTitle(title)
      if (bounds.width < least) popup.setBounds({ ...bounds, width: least, x: Math.max(area.x, Math.min(bounds.x, area.x + area.width - least)) })
    }
    // The page can call for this without end, and a window is slow to ask and to name.
    let naming: NodeJS.Timeout | null = null
    const retitleSoon = () => { naming ??= setTimeout(() => { naming = null; retitle() }, RETITLE_MS) }
    popup.on('resize', retitleSoon)
    popup.on('page-title-updated', (event) => { event.preventDefault(); retitleSoon() })
    contents.on('did-navigate', retitle)
    retitle()
    // Its page's dialogs hold this window alone, and name the frame they are from. From the second on
    // the user can stop them, whichever of its frames would ask next.
    let asked = 0
    let stopped = false
    takePageDialogs(contents, async ({ kind, site, text }, signal) => {
      if (stopped || popup.isDestroyed()) return false
      // One raised before anything is painted, which it never is while its page waits.
      if (!popup.isVisible()) popup.show()
      const { response, checkboxChecked } = await dialog.showMessageBox(popup, {
        message: text,
        detail: site,
        signal,
        ...(asked++ > 0 ? { checkboxLabel: label('Native.stopPageDialogs') } : {}),
        ...(kind === 'confirm' ? { buttons: [label('Native.ok'), label('Native.cancel')], defaultId: 0, cancelId: 1 } : { buttons: [label('Native.ok')], defaultId: 0, cancelId: 0 })
      })
      if (checkboxChecked) stopped = true
      return response === 0
    })
    // The user closing it closes it, whatever its page would rather.
    contents.on('will-prevent-unload', (event) => event.preventDefault())
    stopEndlessPage(contents, () => { if (!popup.isDestroyed()) popup.destroy() }, (bounds) => { if (!popup.isDestroyed()) popup.setBounds(bounds) })
    popup.once('ready-to-show', () => { if (!popup.isDestroyed()) popup.show() })
    const contentsId = contents.id
    const entry: Popup = { window: popup, contentsId, tab }
    popups.set(contentsId, entry)
    const open = popupsOfTab.get(tab.id) ?? new Set<Popup>()
    open.add(entry)
    popupsOfTab.set(tab.id, open)
    popup.once('closed', () => {
      popups.delete(contentsId)
      pageOpens.forget(taken.place)
      const left = popupsOfTab.get(tab.id)
      left?.delete(entry)
      if (left && !left.size) popupsOfTab.delete(tab.id)
    })
    server?.emit({ event: 'userInput', tabId: tab.id })
    return popup
  }

  // A page already made for a window or tab it asked for, which carries what no address does: the
  // form it was sent, and who sent it. None when the user asked for the tab over the page's head (a
  // form's button pressed with Command held).
  const madePage = (options: BrowserWindowConstructorOptions): WebContents | null =>
    'webContents' in options ? (options.webContents as WebContents | undefined) ?? null : null

  // What a page of a tab opens: a window of its own only when the user's click just asked for a
  // sign-in or payment popup, a tab of the same owner's for any other link, nothing else. The tab
  // a popup belongs to decides both; an agent's click or a page opening one on its own never puts a
  // window on the user's screen.
  const opensFromPage = (tab: Tab, opener: WebContents, details: HandlerDetails): WindowOpenHandlerResponse => {
    const { url } = details
    const http = /^https?:\/\//i.test(url)
    const at = Date.now()
    const click = userInputs.opensForUser(tab.id, agentActing.has(tab.id), at)
    if (click?.popup && opensAsPopup(details)) {
      if (!http && url !== 'about:blank') return { action: 'deny' }
      if ((popupsOfTab.get(tab.id)?.size ?? 0) >= POPUPS_PER_TAB) return { action: 'deny' }
      const taken = pageOpens.spend(tab.id, click, at)
      if (taken) return { action: 'allow', overrideBrowserWindowOptions: { webPreferences: PAGE_DIALOGS }, createWindow: (options) => openPopup(tab, opener, details.features, options, taken).webContents }
    }
    if (!http) return { action: 'deny' }
    // A page opens only a few a minute unless the user, or the agent, clicked for it.
    const taken = pageOpens.take(tab.id, click ?? agentCredit(tab.id, at), at)
    if (!taken) return { action: 'deny' }
    // A form sent to a new tab: its page is Chromium's own, still holding what was filled in.
    if (details.postBody) return {
      action: 'allow',
      outlivesOpener: true,
      overrideBrowserWindowOptions: { webPreferences: PAGE_DIALOGS },
      createWindow: (options) => {
        const made = madePage(options)
        openLinkTab(tab, url, taken, made)
        // Typed as always there; Electron itself has none to match when it made none.
        return made as WebContents
      }
    }
    openLinkTab(tab, url, taken)
    return { action: 'deny' }
  }

  const open = async (conversationId: string | null, viewport: BrowserViewport | null, userOwned = conversationId === null, partition = PARTITION, made: MadePage | null = null, openerId: string | null = null): Promise<Tab> => {
    if (closing) throw new HostError('browser-unavailable', '内置浏览器正在关闭')
    const coming: Opening = { openerId, conversationId, userOwned, partition, dropped: false }
    // Off the panel a tab rests as a hidden page does (see WindowSlot), its frames and timers held
    // back, so a video or an animation left open costs nothing; keepAwake lifts that for the agent.
    const view = new WebContentsView(made ? { webContents: made.contents, webPreferences: PAGE_DIALOGS } : { webPreferences: { partition, sandbox: true, contextIsolation: true, nodeIntegration: false, ...PAGE_DIALOGS } })
    view.setBounds({ x: 0, y: 0, ...BROWSER_VIEWPORT })
    const contents = view.webContents
    gate.install(contents.session)
    followSiteUserAgent(contents, () => deviceOf(tabOf(contents.id)?.viewport ?? null) !== 'desktop')
    let link: { proxy: TabProxy; browser: Browser } | null = null
    // Done once the last has let go of the debugger, whoever asked: it would take it from the next.
    let unlinking: Promise<void> = Promise.resolve()
    const unlink = () => {
      const ended = link
      link = null
      if (ended) unlinking = unlinking.then(async () => {
        await ended.browser.close().catch(() => {})
        ended.proxy.close()
      })
      return unlinking
    }
    // Has Playwright drive the page. timeout 0 waits for as long as the page takes to be there.
    // wanted: whether what it is for still stands; endConnecting gives it up meanwhile.
    let endConnecting: (() => void) | null = null
    const connect = async (timeout?: number, wanted = () => true): Promise<Page> => {
      const proxy = await startTabProxy(contents)
      const gone = () => proxy.close()
      contents.once('destroyed', gone)
      endConnecting = gone
      try {
        if (!wanted()) throw new HostError('browser-page-crashed', PAGE_CRASHED)
        const browser = await chromium.connectOverCDP(proxy.endpoint, timeout === undefined ? {} : { timeout })
        const page = browser.contexts()[0]?.pages()[0]
        if (!page || contents.isDestroyed() || !wanted()) {
          await browser.close().catch(() => {})
          throw new HostError('browser-unavailable', '标签页没有打开')
        }
        link = { proxy, browser }
        return page
      } catch (error) {
        proxy.close()
        throw error
      } finally {
        if (endConnecting === gone) endConnecting = null
        if (!contents.isDestroyed()) contents.off('destroyed', gone)
      }
    }
    // One already made is a tab from its first moment, so everything that asks whose a page is finds
    // it. Playwright reaches it only once the server has answered what it was sent.
    let page: Page
    if (made) page = pageToCome(contents, made.url)
    else {
      opening.add(coming)
      try {
        await contents.loadURL('about:blank')
        page = await connect()
        if (viewport) await applyViewport(contents, viewport)
        if (coming.dropped) throw new HostError('browser-tab-not-found', '标签页已关闭')
      } catch (error) {
        await unlink()
        if (!contents.isDestroyed()) contents.close()
        throw error
      } finally {
        opening.delete(coming)
      }
    }
    let tab: Tab
    // Of the document that is open, not one on its way.
    let address = made ? '' : 'about:blank'
    // Whether its page is on its way to another; one opened by a page is before it is ours.
    let leaving = contents.isLoading()
    // The last page to come, crashed since or not: isCrashed() says it is not as soon as another is asked for.
    let standing: 'crashed' | 'loading' | 'loaded' = 'loaded'
    const capture = new BrowserCapture(() => tab.page)
    let restoring: Promise<void> | null = null
    // Whether Playwright ever had its page.
    let had = !made
    // The size the page on its way was asked for at, where it is one that may be asked for again.
    let askedAt: { viewport: BrowserViewport | null } | null = null
    // Gives up connecting Playwright to a page that crashed meanwhile: nothing would answer it, and
    // what it got would be of the page that is gone, not of the next.
    let dropRestore: (() => void) | null = null
    const restore = (timeout?: number) => {
      if (restoring) return restoring
      let lost = false
      const drop = () => {
        lost = true
        restoring = null
        dropRestore = null
        // The page on its way, if any, may come as another device now that the debugger is off it.
        if (askedAt) askedAt = { viewport: null }
        endConnecting?.()
        const ended = link
        link = null
        ended?.proxy.close()
        void ended?.browser.close().catch(() => {})
      }
      const stillThere = () => { if (lost) throw new HostError('browser-page-crashed', PAGE_CRASHED) }
      const run: Promise<void> = (async () => {
        if (!views.has(tab.id) || contents.isDestroyed()) return
        const resumed = await connect(timeout, () => !lost).catch((error: unknown) => { stillThere(); throw error })
        stillThere()
        if (!views.has(tab.id)) { await unlink(); return }
        // A size chosen before there was a page to hold to it, again if another was chosen meanwhile.
        // One that came as another device is loaded again, but not a form's answer in its new tab:
        // that would send the form a second time.
        let cameAt = askedAt ? askedAt.viewport : tab.viewport
        // undefined for one that is to be held to its size, or let go of one, whatever that is.
        let held: BrowserViewport | null | undefined = had || tab.viewport ? undefined : null
        while (tab.toCome && tab.viewport !== held) {
          const next: BrowserViewport | null = tab.viewport
          held = next
          await applyViewport(contents, next, had ? cameAt : next).catch(async (error: unknown) => { stillThere(); await unlink(); throw error })
          stillThere()
          cameAt = next
          if (!views.has(tab.id)) { await unlink(); return }
        }
        askedAt = null
        if (contents.isCrashed()) {
          await unlink()
          registry.crash(tab)
          throw new HostError('browser-page-crashed', PAGE_CRASHED)
        }
        had = true
        openedBy.delete(tab.id)
        registry.replacePage(tab, resumed, contents.isLoading())
      })().finally(() => {
        if (lost) return
        restoring = null
        dropRestore = null
      })
      restoring = run
      dropRestore = drop
      return run
    }
    // Nothing has come yet of a page that is on its way.
    const awaited = () => tab.toCome && !contents.isDestroyed() && contents.getURL() === ''
    let givenUp = false
    // Resolves once Playwright has the page; one whose connection failed is tried again. now: for the
    // user's own say, which is better refused than kept waiting on a server.
    const ready = async (now = false) => {
      // Linked, but its page not in place yet: there is still the size to hold it to.
      if (tab.crashed) throw new HostError('browser-page-crashed', PAGE_CRASHED)
      if ((link && !tab.toCome) || tab.debugging) return
      if (now && awaited()) throw new HostError('browser-unavailable', '页面还在等待网站回应，打开后再试')
      await restore()
    }
    const devtools = async () => {
      if (contents.isDevToolsOpened()) { contents.closeDevTools(); return }
      await ready(true)
      if (tab.debugging) { await restore(); return }
      await unasked(tab.id, () => capture.cancel())
      // Electron DevTools takes the debugger transport. Keep the page, then reconnect on close.
      registry.setDebugging(tab, true)
      await unlink()
      contents.once('devtools-closed', () => { void restore().catch((error: unknown) => console.error('[browser] reconnect after DevTools:', error)) })
      try { contents.openDevTools({ mode: 'detach', activate: true }) }
      catch (error) { await restore(); throw error }
    }
    // Why the page on its way did not come, null once it has.
    const nextPage = () => {
      let came = false
      const failure = new Promise<string | null>((resolve) => {
        const done = (said: string | null) => {
          clearTimeout(late)
          contents.off('did-fail-load', failed)
          contents.off('did-stop-loading', stopped)
          contents.off('destroyed', closed)
          resolve(said)
        }
        const closed = () => done(null)
        // Given up for another, which is waited for in its place; or the answer was a file, or
        // nothing at all, and no page comes of it.
        const stopped = () => { setTimeout(() => { if (contents.isDestroyed() || !contents.isLoadingMainFrame()) done(NO_PAGE) }, 100) }
        const failed = (_event: unknown, code: number, description: string, url: string, isMainFrame: boolean) => {
          if (!isMainFrame) return
          if (code === ERR_ABORTED) stopped()
          else done(`net::${description} at ${url}`)
        }
        const late = setTimeout(() => done('网站没有回应'), NAVIGATION_TIMEOUT_MS)
        contents.once('did-navigate', () => { came = true; done(null) })
        contents.on('did-fail-load', failed)
        contents.on('did-stop-loading', stopped)
        contents.once('destroyed', closed)
      })
      return { failure, came: () => came }
    }
    // Holds a crashed page to its size as it loads, so the site is asked once, as that device, and
    // its page finds itself at that size: the device first, for what is asked, and all of it once
    // the load has begun, when there is a page again for it to reach.
    const loadAtSize = () => {
      const { viewport } = tab
      askedAt = { viewport: null }
      // Attached still where an earlier try, maybe at another size, is on its way.
      if (!viewport && !contents.debugger.isAttached()) return
      try {
        if (!contents.debugger.isAttached()) contents.debugger.attach('1.3')
      } catch {
        // Something else has the debugger: it comes as to a desktop, and is loaded again.
        return
      }
      askedAt = { viewport }
      void applyDevice(contents, viewport).catch(() => {})
      contents.once('did-start-navigation', () => { if (contents.debugger.isAttached()) void applyViewport(contents, viewport, viewport).catch(() => {}) })
    }
    const resendsForm = () => {
      const { navigationHistory } = contents
      return mayResendForm(navigationHistory.getEntryAtIndex(navigationHistory.getActiveIndex())?.pageState)
    }
    // Has a crashed page back, answering why a step in its history did not get there. Asked again
    // before it is back, the later try counts, and the earlier one answers as that does, unless it
    // was for an address of its own.
    let tries = 0
    let latest: Promise<string | null> = Promise.resolve(null)
    // The latest while it waits on its site, and since when.
    let asking: { step: 'back' | 'forward' | 'reload'; since: number } | null = null
    // The latest until it is done; forAddress: it makes way for an address.
    let underway: { attempt: Promise<string | null>; forAddress: boolean } | null = null
    // The entry the latest is for, until its navigation is under way and Chromium counts from there.
    let heading: number | null = null
    const revive = (wanted: 'back' | 'forward' | 'reload' | null): Promise<string | null> => {
      if (!tab.crashed) {
        // It is back, and goes where it is told now: a try still on its way there gives way.
        tries++
        latest = Promise.resolve(null)
        asking = underway = heading = null
        return latest
      }
      const { navigationHistory } = contents
      const from = heading ?? navigationHistory.getActiveIndex()
      const to = from + (wanted === 'back' ? -1 : wanted === 'forward' ? 1 : 0)
      // With nowhere to step to, the page there was is what comes back.
      const nowhere = to !== from && (to < 0 || to >= navigationHistory.length())
      const step = nowhere ? 'reload' : wanted
      // To load again what was only just asked for is that load. After that it is asked for again,
      // as its site may answer now, but not where that might send a form twice. A step in the
      // history would be lost to a reload, which loads the page it left.
      if (step === 'reload' && asking && (asking.step !== 'reload' || Date.now() - asking.since < SAME_RELOAD_MS || resendsForm())) return latest
      // Nor is there anything yet to load again but the blank page the address is opened from, or
      // any need to for a step that leads nowhere.
      if (step === 'reload' && underway && (underway.forAddress || nowhere)) return underway.attempt
      asking = step === null ? null : { step, since: Date.now() }
      heading = step === null ? null : nowhere ? from : to
      const attempt = reviveOnce(step, ++tries)
      latest = attempt
      const mine = { attempt, forAddress: step === null }
      underway = mine
      const ended = () => { if (underway === mine) underway = heading = null }
      attempt.then(ended, ended)
      return attempt
    }
    // Whether the page there is is that entry's, by its address: while another is about to come in
    // its place, the entry Chromium stands on is already that one's.
    const isThere = (index: number | null) => index !== null && contents.navigationHistory.getEntryAtIndex(index)?.url === address
    // Calls off what is on its way. Another page that has answered already comes all the same, once
    // the one there is not busy: a step to the one there waits for that, to step back from it.
    const callOff = async (turn: number) => {
      contents.stop()
      if (!isThere(heading)) return
      let came = false
      const arrived = () => { came = true }
      contents.once('did-navigate', arrived)
      // Not until the tab stops loading: a frame of another site can go on with that by itself.
      const until = Date.now() + NAVIGATION_TIMEOUT_MS
      while (!came && turn === tries && !contents.isDestroyed() && contents.isLoadingMainFrame() && Date.now() < until) {
        await new Promise((resolve) => { setTimeout(resolve, CALLED_OFF_POLL_MS) })
        if (!came && turn === tries && !contents.isDestroyed()) contents.stop()
      }
      if (!contents.isDestroyed()) contents.off('did-navigate', arrived)
    }
    // Sets a crashed tab on its way to the entry it is heading for; null where that page is there.
    const goTo = (step: 'back' | 'forward' | 'reload') => {
      const { navigationHistory } = contents
      // Chromium takes a reload soon after another for the same one, and asks nothing; and a step
      // back to the page that crashed, while another is on its way, only calls that one off.
      contents.stop()
      const active = navigationHistory.getActiveIndex()
      const target = Math.min(heading ?? active, navigationHistory.length() - 1)
      heading = null
      const stays = step === 'reload' || (target === active && (isThere(target) || !contents.isLoadingMainFrame()))
      // An earlier try has had it back already, and only Playwright is still to reach it. One that
      // was still loading has just been cut off, and comes again unless that might send a form twice.
      if (step !== 'reload' && stays && (standing === 'loaded' || (standing === 'loading' && resendsForm()))) return null
      const next = nextPage()
      loadAtSize()
      if (stays) reloadCrashed(contents)
      else navigationHistory.goToIndex(target)
      return next
    }
    const reviveOnce = async (step: 'back' | 'forward' | 'reload' | null, turn: number): Promise<string | null> => {
      // Playwright's own word that the page has gone is not the tab's end.
      registry.standIn(tab, pageToCome(contents, address))
      // Being connected again for an earlier try: that goes on, and has whatever comes now.
      if (!restoring) await unlink()
      // One asked for meanwhile may be on its way already, and is not to be called off.
      if (turn !== tries) return step === null ? SUPERSEDED : latest
      if (step === null) await contents.loadURL('about:blank').catch(() => {})
      else if (step !== 'reload' && standing !== 'crashed') {
        await callOff(turn)
        if (turn !== tries) return latest
        if (contents.isDestroyed()) throw new HostError('browser-tab-not-found', '标签页已关闭')
      }
      const next = step === null ? null : goTo(step)
      const failure = await next?.failure ?? null
      if (turn === tries) asking = null
      const nothing = failure === NO_PAGE && !next?.came()
      if (nothing) await restoring?.catch(() => {})
      // An earlier try had its page back, which crashed as this one was on its way: Playwright lets
      // go of it, which is not the tab's end either.
      if (tab.crashed && !tab.toCome) {
        registry.standIn(tab, pageToCome(contents, address))
        await unlink()
      }
      if (turn !== tries) return step === null ? SUPERSEDED : latest
      if (!views.has(tab.id) || contents.isDestroyed()) throw new HostError('browser-tab-not-found', '标签页已关闭')
      // An earlier try's page is back, and stays as this one brought none.
      if (nothing && !tab.crashed) return failure
      // Nothing came: there is still no page to have back, nor one for a size to be left on.
      if (contents.isCrashed() || nothing) {
        await unlink()
        if (!contents.isDestroyed() && contents.debugger.isAttached()) contents.debugger.detach()
        registry.crash(tab)
        return failure ?? PAGE_CRASHED
      }
      if (contents.isDevToolsOpened()) contents.closeDevTools()
      if (tab.toCome || tab.debugging) await restore().catch((error: unknown) => { if (turn === tries) throw error })
      if (turn !== tries) return step === null ? SUPERSEDED : latest
      // One later than it was waited for may have come by now.
      return next?.came() ? null : failure
    }
    // One that crashes meanwhile takes the size once it is back. The debugger may leave a size it was
    // given before the crash without an answer until the page is loaded again.
    const sizeOrCrash = async (next: BrowserViewport | null) => {
      let gone = () => {}
      const crash = new Promise<void>((resolve) => { gone = resolve })
      contents.once('render-process-gone', gone)
      try {
        await Promise.race([crash, applyViewport(contents, next, tab.viewport)])
      } catch (error) {
        if (contents.isDestroyed() || (!contents.isCrashed() && !CRASHED_MEANWHILE.test(String(error)))) throw error
      } finally {
        contents.off('render-process-gone', gone)
      }
    }
    const close = async () => {
      if (!views.has(tab.id)) return
      await unasked(tab.id, () => capture.cancel())
      forget(tab)
      await unlink()
      if (!contents.isDestroyed()) contents.close()
    }
    tab = registry.add(coming.conversationId, page, {
      close,
      devtools,
      ready,
      leaveAwaited: async () => {
        if (!awaited()) return
        givenUp = true
        await contents.loadURL('about:blank').catch(() => {})
      },
      revive,
      cancelCapture: () => unasked(tab.id, () => capture.cancel()),
      setViewport: (next) => unasked(tab.id, async () => {
        if (!tab.toCome && !tab.crashed) await sizeOrCrash(next)
        registry.setViewport(tab, next)
        slot.setViewport(tab.id, next)
      }),
      address: () => address,
      loading: () => !contents.isDestroyed() && contents.isLoading(),
      leaving: () => leaving,
      title: () => contents.isDestroyed() ? '' : contents.getTitle()
    }, viewport, userOwned)
    if (made && openerId) openedBy.set(tab.id, openerId)
    captures.set(tab.id, capture)
    views.set(tab.id, view)
    if (partition !== PARTITION) pluginPartitions.set(tab.id, partition)
    slot.rest(view)
    contents.on('render-process-gone', (_event, { reason }) => {
      if (reason === 'clean-exit' || !views.has(tab.id)) return
      standing = 'crashed'
      // One Playwright never had has nothing to come back to.
      if (!had) { void close(); return }
      dropRestore?.()
      registry.crash(tab)
    })
    stopEndlessPage(contents, () => { if (!contents.isDestroyed() && !contents.isCrashed()) contents.forcefullyCrashRenderer() })
    contents.once('destroyed', () => {
      userInputs.forget(tab.id)
      pageOpens.forget(tab.id)
      agentClicks.delete(tab.id)
      agentKeys.delete(tab.id)
      void close()
    })
    // A popup the user's click asked a page for (a sign-in, a payment) gets a window of its own: it
    // answers the site that opened it through window.opener, which a tab of ours would not keep.
    // Every other link that wants a window of its own gets a tab of the same owner's instead; one
    // the user just clicked takes that tab for them before it goes, as their click took this one.
    contents.setWindowOpenHandler((details) => opensFromPage(tab, contents, details))
    bindBrowserShortcuts(contents, tab.id, slot, process.platform === 'darwin' ? 'darwin' : process.platform === 'win32' ? 'win32' : 'linux', () => capture.active)
    contents.on('context-menu', (_event, params) => {
      const template = browserContextMenuTemplate(params, {
        back: contents.navigationHistory.canGoBack(),
        forward: contents.navigationHistory.canGoForward()
      }, label, {
        openLink: (url) => openLinkTab(tab, url, null),
        copyText: (text) => clipboard.writeText(text),
        navigate: (step) => {
          if (tab.crashed) { void goto(tab, { history: step }).catch(() => {}); return }
          stayed.delete(tab.id)
          touched.add(tab.id)
          if (step === 'back') contents.navigationHistory.goBack()
          else if (step === 'forward') contents.navigationHistory.goForward()
          else contents.reload()
        },
        edit: (action) => {
          if (action === 'undo') contents.undo()
          else if (action === 'redo') contents.redo()
          else if (action === 'cut') contents.cut()
          else if (action === 'copy') contents.copy()
          else if (action === 'paste') contents.paste()
          else contents.selectAll()
        }
      })
      if (template.length) Menu.buildFromTemplate(template).popup()
    })
    // A page that asks before it is left (an editor with unsaved work) has its leaving called off
    // by Electron without a word unless this answers; the dialog Playwright is told of is gone by
    // the time it replies. Back, reload and the page's own links then all did nothing. The user is
    // asked, as Chrome asks, once: a page that keeps leaving would have the box, which holds up the
    // whole app, come back for ever.
    watchInput(tab, contents)
    contents.on('will-prevent-unload', (event) => {
      if (!stayed.has(tab.id) && confirmLeave()) { event.preventDefault(); return }
      stayed.add(tab.id)
      held.set(tab.id, (held.get(tab.id) ?? 0) + 1)
    })
    // The user is asked what the page asks while they look at it; otherwise, and while anything drives
    // the tab, which could not go on, the answer is no, and both they and the agent are told.
    takePageDialogs(contents, async (said, signal) => {
      const asks = asksUser(tab.id)
      const ok = await tabDialogs.answer(tab.id, said, asks, signal)
      registry.noteDialog(tab, said, ok, asks && asksUser(tab.id))
      return ok
    }, (said) => {
      tabDialogs.refuse(tab.id, said)
      registry.noteDialog(tab, said, false, false)
    })
    const arrived = (url: string) => {
      address = url
      leaving = false
      stayed.delete(tab.id)
      tabDialogs.moved(tab.id, !touched.delete(tab.id))
      registry.moved(tab)
    }
    contents.on('did-navigate', (_event, url) => { standing = 'loading'; arrived(url) })
    contents.on('did-finish-load', () => { if (standing === 'loading') standing = 'loaded' })
    // An error page is another page too, and told of only here. One called off leaves the page there was.
    contents.on('did-fail-load', (_event, code, _description, url, isMainFrame) => { if (isMainFrame && code !== ERR_ABORTED) arrived(url) })
    contents.on('did-navigate-in-page', (_event, url, isMainFrame) => {
      if (!isMainFrame) return
      address = url
      if (tab.debugging) registry.addressed()
    })
    // One it makes up from the address is not the page's. Until its site has answered, what its opener
    // writes in it is not either.
    contents.on('page-title-updated', (_event, title, explicit) => { if (explicit && !awaited()) registry.titled(tab, title) })
    contents.on('focus', () => slot.sendToRenderer('antumi:browser-focused', { tabId: tab.id, focused: true }))
    contents.on('blur', () => slot.sendToRenderer('antumi:browser-focused', { tabId: tab.id, focused: false }))
    // Also where no page came of it: a file to download, or nothing at all.
    contents.on('did-start-navigation', (details) => { if (details.isMainFrame && !details.isSameDocument) leaving = true })
    contents.on('did-stop-loading', () => {
      leaving = false
      registry.stoppedLoading(tab)
    })
    if (made) {
      tab.loading = true
      // An answer that is no page (a file to download) leaves nothing to show. The download is told of
      // only after this, and is found by the tab it came to.
      contents.on('did-stop-loading', () => {
        if (awaited() && !givenUp) setTimeout(() => { if (awaited() && !givenUp && !contents.isLoading()) void close() }, NO_PAGE_MS)
      })
      // One that fails is tried again when something asks for the page; the tab stays the user's to see.
      void restore(0).catch(() => {})
    }
    return tab
  }

  // What a page's dialogs said during an action, ahead of the page as it stands.
  const withDialogs = (tab: Tab, before: number, snapshot: string): string => {
    const count = tab.dialogCount - before
    if (count <= 0) return snapshot
    const told = tab.dialogs.slice(-count)
    const heading = `页面弹出了 ${count} 个提示框，已自动关闭（confirm 按取消处理）`
    return [heading, ...(told.length < count ? [`只列出最后 ${told.length} 个`] : []), ...told, '', snapshot].join('\n')
  }
  // One that waited past its deadline for the page has been refused already: it is not to be done
  // to whatever page comes now.
  const stillWanted = (since: number) => {
    if (overdue(since)) throw new HostError('browser-action-timeout', '等待页面超时，操作没有执行')
  }

  // byAgent: a page the user chose to stay on stays, unasked, however often it is told to go.
  const goto = async (tab: Tab, to: BrowserNavigateTo, byAgent = false): Promise<Navigation> => {
    const since = Date.now()
    const dialogsBefore = tab.dialogCount
    const heldBefore = held.get(tab.id) ?? 0
    if (!byAgent) stayed.delete(tab.id)
    touched.add(tab.id)
    // A page still to come has no history; going elsewhere gives it up.
    if (tab.toCome && 'history' in to && views.get(tab.id)?.webContents.getURL() === '') return { tab: registry.describe(tab), outcome: 'done', snapshot: null }
    if ('url' in to) await tab.attachment.leaveAwaited?.()
    const revived = tab.crashed
    // One of an earlier navigation nobody waited for.
    gate.takeOutcome(tab.id)
    const failed = await tab.attachment.revive?.('url' in to ? null : to.history) ?? null
    if (!failed) await tab.attachment.ready?.()
    stillWanted(since)
    const { page } = tab
    try {
      if (failed) throw new Error(failed)
      if (revived && 'history' in to) await page.waitForLoadState('load', { timeout: NAVIGATION_TIMEOUT_MS })
      else if ('url' in to) await page.goto(normalizeBrowserUrl(to.url), { waitUntil: 'load', timeout: NAVIGATION_TIMEOUT_MS })
      else if (to.history === 'back') await page.goBack({ waitUntil: 'load', timeout: NAVIGATION_TIMEOUT_MS })
      else if (to.history === 'forward') await page.goForward({ waitUntil: 'load', timeout: NAVIGATION_TIMEOUT_MS })
      else await page.reload({ waitUntil: 'load', timeout: NAVIGATION_TIMEOUT_MS })
    } catch (error) {
      const outcome = gate.takeOutcome(tab.id)
      if (outcome !== 'done') return { tab: registry.describe(tab), outcome, snapshot: null }
      if ((held.get(tab.id) ?? 0) > heldBefore) throw new HostError('browser-navigation-failed', '页面在离开前要求确认，用户选择了留在原页')
      const message = error instanceof Error ? error.message : String(error)
      // A slow page still shows what it has; anything else is a failure the agent should know,
      // in Chromium's words (net::ERR_NAME_NOT_RESOLVED at https://…), without Playwright's.
      if (!(error instanceof Error && error.name === 'TimeoutError')) throw new HostError('browser-navigation-failed', (message.split('\n')[0] ?? message).replace(/^page\.\w+: /, ''))
    }
    await registry.refreshTitle(tab)
    return { tab: registry.describe(tab), outcome: 'done', snapshot: withDialogs(tab, dialogsBefore, await actions.snapshot(page)) }
  }

  // A link opened from a tab gets a tab of the same owner's; one the user opened is theirs to take,
  // as their click took the tab it came from. taken: how a page came to open it, null for the user
  // asking Antumi itself, which counts against no page. made: the tab's page when it is there
  // already, on its way to url by itself; it is a tab before anything of it can run.
  const openLinkTab = (opener: Tab, url: string, taken: TakenOpen | null, made: WebContents | null = null) => {
    const byUser = taken?.byUser ?? true
    void open(opener.conversationId, null, opener.userOwned, pluginPartitions.get(opener.id) ?? PARTITION, made && { contents: made, url }, opener.id).then(async (opened) => {
      if (taken && views.has(opened.id)) pageOpens.opened(taken.place, opened.id)
      else if (taken) pageOpens.forget(taken.place)
      // A tab that was shared passes that on: the page that opens it may be one the agent left.
      if (opener.wasShared) opened.wasShared = true
      // Sent before anything else can emit tabs: core shows the new tab only when this input lands
      // on a tab its latest tabs event added (BrowserService's freshTabs).
      if (byUser) server?.emit({ event: 'userInput', tabId: opened.id })
      if (!made) await goto(opened, { url })
    }, (error: unknown) => {
      if (taken) pageOpens.forget(taken.place)
      throw error
    }).catch(() => {})
  }

  // An action on a tab, then the page as it stands afterwards. One that overran its deadline stops
  // counting the tab's input as the agent's, so the user can take it back. asks: whether it can
  // follow a link, and by what; what a page opens during any other is its own.
  const act = (tabId: string, run: (tab: Tab) => Promise<void>, asks: 'click' | 'key' | null = null): Promise<BrowserHostResult<'click'>> => {
    const action = ++actionCount
    const inputs = asks === 'key' ? agentKeys : agentClicks
    const credit = openCredit({ byUser: false, key: asks === 'key', popup: false })
    const before = inputs.get(tabId)
    const since = Date.now()
    const dialogsBefore = registry.all().find((each) => each.id === tabId)?.dialogCount ?? 0
    const input: AgentInput = { until: Infinity, credit: before && Date.now() < before.until ? followingCredit(before.credit, credit) : credit }
    // Its own mark only: one that overran may end while the next is at work.
    const ended = () => {
      if (agentActing.get(tabId) === action) agentActing.delete(tabId)
      input.until = Math.min(input.until, Date.now() + OPENED_BY_INPUT_MS)
    }
    return keepAwake(tabId, async () => {
      const tab = registry.get(tabId)
      registry.touch(tab)
      await tab.attachment.ready?.()
      stillWanted(since)
      agentActing.set(tabId, action)
      if (asks) inputs.set(tabId, input)
      try {
        await run(tab)
        await actions.settle(tab.page)
      } finally {
        ended()
      }
      await registry.refreshTitle(tab)
      return { tab: registry.describe(tab), snapshot: withDialogs(tab, dialogsBefore, await actions.snapshot(tab.page)) }
    }).finally(ended)
  }

  const shutdown = async () => {
    if (closing) return
    closing = true
    for (const requests of pluginRequests.values()) for (const request of requests) request.abort()
    gate.cancelAll()
    for (const each of downloading) each.removeListener('will-download', onDownload)
    drop(() => true)
    downloads.dispose()
    await Promise.all(registry.all().map((tab) => tab.attachment.close()))
    await server?.close()
    await rm(hostFile, { force: true }).catch(() => {})
  }

  server = await startHostServer({
    'plugin.session': async ({ key, site, request }) => {
      const partition = `persist:antumi-plugin-${key}`
      const current = session.fromPartition(partition)
      siteUserAgents(current)
      guardTabPermissions(current, isPopup)
      takeDownloads(current)
      if (request.action === 'disconnect') {
        for (const controller of pluginRequests.get(key) ?? []) controller.abort()
        drop((each) => each.partition === partition)
        await Promise.all(registry.all().filter((tab) => pluginPartitions.get(tab.id) === partition).map((tab) => tab.attachment.close()))
        await current.clearStorageData()
        await current.clearCache()
        return { connected: false }
      }
      if (request.action === 'open') {
        const existing = registry.all().find((tab) => pluginPartitions.get(tab.id) === partition)
        if (existing) {
          void keepAwake(existing.id, () => goto(existing, { url: new URL(site.loginPath, site.origin).href })).catch(() => {})
          return { connected: true, tabId: existing.id }
        }
        const tab = await open(null, null, true, partition)
        void keepAwake(tab.id, () => goto(tab, { url: new URL(site.loginPath, site.origin).href })).catch(() => {})
        return { connected: true, tabId: tab.id }
      }
      const connected = (await current.cookies.get({ url: site.origin })).length > 0
      if (request.action === 'status') return { connected }
      if (!connected) throw new HostError('plugin-login-required', '请先在浏览器登录')
      const controller = new AbortController()
      const requests = pluginRequests.get(key) ?? new Set<AbortController>()
      pluginRequests.set(key, requests)
      requests.add(controller)
      try {
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(request.timeoutMs ?? 12_000)])
        const response = await pluginSessionRequest(site.origin, request, signal, (options) => net.request({ ...options, session: current, headers: { ...options.headers, 'User-Agent': current.getUserAgent() } }), site.requestOrigins)
        return { connected: true, response }
      } finally {
        requests.delete(controller)
        if (!requests.size) pluginRequests.delete(key)
      }
    },
    status: () => READY,
    'tabs.list': () => ({ tabs: registry.list() }),
    'tabs.open': async ({ conversationId, url, viewport }) => {
      const tab = await open(conversationId ?? null, viewport ?? null)
      if (!url) return { tab: registry.describe(tab), outcome: 'done', snapshot: null }
      return keepAwake(tab.id, () => goto(tab, { url }))
    },
    'tabs.close': async ({ tabId }) => {
      await registry.get(tabId).attachment.close()
      return { ok: true }
    },
    'tabs.closeAll': async ({ conversationId }) => {
      // As of those there already: the user's own goes back to them.
      for (const each of opening) if (each.conversationId === conversationId && each.userOwned) each.conversationId = null
      drop((each) => each.conversationId === conversationId)
      for (const tab of registry.ofConversation(conversationId)) {
        if (tab.userOwned) registry.share(tab, null)
        else await tab.attachment.close().catch(() => {})
      }
      return { ok: true }
    },
    'tabs.share': async ({ tabId, conversationId }) => {
      const tab = registry.get(tabId)
      await tab.attachment.cancelCapture?.()
      // What its page is only now opening goes with it.
      for (const each of registry.all()) if (each.toCome && each.userOwned && openedBy.get(each.id) === tabId) registry.share(each, conversationId)
      const shared = registry.share(tab, conversationId)
      for (const each of opening) if (each.openerId === tabId && each.userOwned) each.conversationId = conversationId
      return shared
    },
    capture: async ({ tabId, mode, accent }) => {
      const tab = registry.get(tabId)
      await tab.attachment.ready?.(true)
      if (tab.debugging) throw new HostError('browser-debugging', '关闭开发者工具后再选取页面')
      const capture = captures.get(tabId)
      if (!capture) throw new HostError('browser-tab-not-found', '标签页不存在')
      return unasked(tabId, async () => {}).then(() => capture.capture(mode, accent))
    },
    'capture.cancel': async ({ tabId }) => { await registry.get(tabId).attachment.cancelCapture?.(); return { ok: true } },
    devtools: async ({ tabId }) => { await registry.get(tabId).attachment.devtools?.(); return { ok: true } },
    navigate: ({ tabId, to, viewport, agent }) => {
      const tab = registry.get(tabId)
      registry.touch(tab)
      return keepAwake(tabId, async () => {
        if (viewport !== undefined && JSON.stringify(viewport) !== JSON.stringify(tab.viewport)) await tab.attachment.setViewport(viewport)
        return goto(tab, to, agent)
      })
    },
    viewport: async ({ tabId, viewport }) => {
      await registry.get(tabId).attachment.setViewport(viewport)
      return { ok: true }
    },
    snapshot: ({ tabId }) => act(tabId, async () => {}),
    screenshot: async ({ tabId, ...options }) => {
      const tab = registry.get(tabId)
      registry.touch(tab)
      const jpeg = await keepAwake(tabId, async () => { await tab.attachment.ready?.(); return actions.screenshot(tab.page, options) })
      return { tab: registry.describe(tab), jpeg: jpeg.toString('base64') }
    },
    click: ({ tabId, ...params }) => act(tabId, (tab) => actions.click(tab.page, params), 'click'),
    type: ({ tabId, ...params }) => act(tabId, (tab) => actions.type(tab.page, params), params.submit || (!params.replace && /[\r\n]/.test(params.text)) ? 'key' : null),
    press: ({ tabId, ...params }) => act(tabId, (tab) => actions.press(tab.page, params), 'key'),
    hover: ({ tabId, ...params }) => act(tabId, (tab) => actions.hover(tab.page, params)),
    scroll: ({ tabId, ...params }) => act(tabId, (tab) => actions.scroll(tab.page, params)),
    select: ({ tabId, ...params }) => act(tabId, (tab) => actions.select(tab.page, params)),
    wait: ({ tabId, ...params }) => act(tabId, (tab) => actions.wait(tab.page, params)),
    upload: ({ tabId, ...params }) => act(tabId, (tab) => actions.upload(tab.page, params)),
    'downloads.list': () => downloads.list(),
    'downloads.action': async ({ id, action }) => {
      if (action === 'cancel') downloads.cancel(id)
      else {
        const file = await downloads.completedPath(id)
        if (action === 'reveal') shell.showItemInFolder(file)
        else { const error = await shell.openPath(file); if (error) throw new HostError('browser-download-open-failed', error) }
      }
      return { ok: true }
    },
    console: async ({ tabId, sinceNavigation, requestId }) => {
      const tab = registry.get(tabId)
      return { ...registry.console(tab, sinceNavigation ?? false), network: tab.network.list(), ...(requestId ? { request: await tab.network.detail(requestId) } : {}) }
    },
    'host.resolve': ({ checkId, allow }) => {
      gate.resolve(checkId, allow)
      return { ok: true }
    },
    shutdown: () => {
      void shutdown()
      return { ok: true }
    }
  })

  await mkdir(path.dirname(hostFile), { recursive: true, mode: 0o700 })
  await writePrivateJson(hostFile, { port: server.port, token: server.token, pid: process.pid, protocolVersion: BROWSER_HOST_PROTOCOL_VERSION })

  return {
    server,
    viewOf: (tabId) => views.get(tabId) ?? null,
    viewportOf: (tabId) => {
      try {
        return registry.get(tabId).viewport
      } catch {
        return null
      }
    },
    shown: (tabId) => slot.sendToRenderer('antumi:browser-dialog', tabDialogs.state(tabId)),
    answerDialog: (tabId, id, ok, stop) => tabDialogs.reply(tabId, id, ok, stop),
    shutdown
  }
}
