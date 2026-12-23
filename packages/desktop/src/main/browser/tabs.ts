import { randomUUID } from 'node:crypto'
import type { Page } from 'playwright-core'
import type { HostTab } from '@antumi/protocol/node'
import type { BrowserConsole, BrowserViewport } from '@antumi/protocol'
import { HostError } from './host-error'
import { BrowserNetwork } from './browser-network'

type ConsoleEntry = BrowserConsole['messages'][number]
type FailedRequest = BrowserConsole['failedRequests'][number]
// How much of a page's console a tab keeps; the oldest goes first.
const CONSOLE_LIMIT = 200
// A page can change its title thousands of times a second, and each change told of is the whole list
// sent to core, a line of history and a word to every client.
const TITLES_EVERY_MS = 250
// How many of a page's dialogs an agent is told of after its action.
const DIALOGS_TOLD = 5

// The app's own hold on a tab's page, beyond what Playwright sees of it.
export type TabAttachment = {
  close(): Promise<void>
  setViewport(viewport: BrowserViewport | null): Promise<void>
  devtools?(): Promise<void>
  // Until Playwright has the page (see pageToCome): whatever drives it waits for this.
  // now: refused rather than waited for while its site has yet to answer.
  ready?(now?: boolean): Promise<void>
  // Gives up a page whose site has yet to answer, for another to be loaded in its place.
  leaveAwaited?(): Promise<void>
  // Brings a tab whose page crashed back to life, with Playwright on it: on a blank page, for an
  // address to be opened from, or where the step in its history leads.
  revive?(step: 'back' | 'forward' | 'reload' | null): Promise<string | null>
  cancelCapture?(): Promise<void>
  // Where the tab is and what it is called, as the app has it, for while DevTools has taken the page
  // from Playwright.
  address?(): string
  title?(): string
  // Whether its page is loading still: Playwright tells of a load only after it began.
  loading?(): boolean
  // Whether its page is on its way to another, which has not come yet.
  leaving?(): boolean
}

const withoutHash = (url: string) => url.replace(/#.*$/s, '')

export type Tab = {
  id: string
  conversationId: string | null
  userOwned: boolean
  debugging: boolean
  // A page in it asked for a device, the location or an app while the tab was shared, or since, and was refused.
  permissionRefused: boolean
  // It has been shared with an agent: whatever page the agent left it on, or a window that page
  // opened, could ask in the user's name, so none is asked for again.
  wasShared: boolean
  network: BrowserNetwork
  page: Page
  // Whether page is only standing in for one Playwright does not have yet.
  toCome: boolean
  crashed: boolean
  attachment: TabAttachment
  title: string
  // How many documents it has had: a title read is only of the one there when it was asked for.
  documents: number
  loading: boolean
  // Whether its page is what a form was answered with, so that to load it again sends the form
  // again; null where that is not known.
  byForm: boolean | null
  // What the page's dialogs said that were answered without the user, the latest few, and how many
  // there have been.
  dialogs: string[]
  dialogCount: number
  // The size the tab is held at, or null while it follows the panel.
  viewport: BrowserViewport | null
  createdAt: number
  messages: ConsoleEntry[]
  errors: string[]
  failedRequests: FailedRequest[]
  // Where the console stood when the tab last navigated, for reading only what came after.
  navigationMark: { messages: number; errors: number; failedRequests: number }
}

// The start of a long text, on its own: a slice would keep all of it in memory.
const cut = (text: string, length: number) => text.length <= length ? text : Buffer.from(text.slice(0, length), 'utf16le').toString('utf16le')

// What stands for a page before Playwright has it (one Chromium made for a form, its answer still
// on the way): where it is and what it is called, and nothing else of it can be asked. Until
// something has come it is a blank page its opener can write in, and never goes by the address it
// is waiting for: that would put another site's name over the opener's words.
const toCome = new WeakMap<Page, () => string | null>()
export function pageToCome(contents: { isDestroyed(): boolean; getURL(): string; getTitle(): string }, url: string): Page {
  const at = () => (contents.isDestroyed() ? '' : contents.getURL())
  const page = {
    on: () => page,
    url: () => at() || 'about:blank',
    // Chromium calls it by the address it waits for too.
    title: async () => at() ? contents.getTitle() : '',
    isClosed: () => contents.isDestroyed()
  } as unknown as Page
  toCome.set(page, () => (at() ? null : url))
  return page
}

// The pages open, by id, tagged with the conversation each belongs to. Whatever the page does on
// its own (a redirect, a title change, a console line) is noted here as it happens.
export class TabRegistry {
  private readonly tabs = new Map<string, Tab>()
  private readonly activeByConversation = new Map<string, string>()

  constructor(private readonly changed: () => void) {}

  add(conversationId: string | null, page: Page, attachment: TabAttachment, viewport: BrowserViewport | null = null, userOwned = conversationId === null): Tab {
    const tab: Tab = {
      id: randomUUID(),
      conversationId,
      userOwned,
      debugging: false,
      permissionRefused: false,
      wasShared: false,
      network: new BrowserNetwork(),
      page,
      toCome: toCome.has(page),
      crashed: false,
      attachment,
      title: '',
      documents: 0,
      loading: false,
      byForm: null,
      dialogs: [],
      dialogCount: 0,
      viewport,
      createdAt: Date.now(),
      messages: [],
      errors: [],
      failedRequests: [],
      navigationMark: { messages: 0, errors: 0, failedRequests: 0 }
    }
    this.tabs.set(tab.id, tab)
    this.activeByConversation.set(owner(conversationId), tab.id)
    this.listen(tab, page)
    this.changed()
    return tab
  }

  private listen(tab: Tab, page: Page): void {
    tab.network.attach(page)
    let asked: { url: string; form: boolean } | null = null
    page.on('request', (request) => {
      if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
        asked = { url: withoutHash(request.url()), form: request.method() !== 'GET' }
        tab.loading = tab.attachment.loading?.() ?? true
        this.changed()
      }
    })
    page.on('framenavigated', (frame) => {
      if (frame !== page.mainFrame()) return
      // Not of an address the page only gave itself while another was on its way.
      if (asked && asked.url === withoutHash(frame.url())) tab.byForm = asked.form
      tab.navigationMark = { messages: tab.messages.length, errors: tab.errors.length, failedRequests: tab.failedRequests.length }
      this.changed()
    })
    page.on('domcontentloaded', () => { void this.refreshTitle(tab) })
    page.on('load', () => {
      // Its handler may have gone on to another page already.
      tab.loading = tab.attachment.leaving?.() ?? false
      void this.refreshTitle(tab)
    })
    page.on('console', (message) => {
      push(tab, tab.messages, { level: message.type(), text: cut(message.text(), 4000), at: Date.now() }, 'messages')
    })
    // Heard so that Playwright leaves them alone; the app answers them (takePageDialogs).
    page.on('dialog', () => {})
    page.on('pageerror', (error) => push(tab, tab.errors, cut(error.message, 4000), 'errors'))
    page.on('requestfailed', (request) => {
      push(tab, tab.failedRequests, { method: request.method(), url: cut(request.url(), 4096), failure: request.failure()?.errorText.slice(0, 500) ?? '' }, 'failedRequests')
    })
    page.on('close', () => {
      if (tab.page !== page || tab.debugging) return
      this.remove(tab.id)
      // Playwright may lose a page that is still there, which nobody could close once its tab is gone.
      void tab.attachment.close().catch(() => {})
    })
  }

  replacePage(tab: Tab, page: Page, loading = false): void {
    tab.page = page
    tab.toCome = false
    tab.crashed = false
    tab.loading = loading
    this.listen(tab, page)
    tab.debugging = false
    this.changed()
    void this.refreshTitle(tab)
  }

  stoppedLoading(tab: Tab): void {
    if (!tab.loading) return
    tab.loading = false
    this.changed()
  }

  crash(tab: Tab): void {
    tab.crashed = true
    tab.loading = false
    this.changed()
  }

  // Playwright is to have the tab's page anew: until then only what stands for it is there.
  standIn(tab: Tab, page: Page): void {
    tab.page = page
    tab.toCome = true
  }

  // A permission refused to a page in a tab the user shares or shared, which the panel tells them of.
  refusePermission(tab: Tab): void {
    if (tab.permissionRefused) return
    tab.permissionRefused = true
    this.changed()
  }

  // A dialog of the page's, in its console, and kept for the agent's answer when nobody saw it.
  noteDialog(tab: Tab, dialog: { kind: string; text: string }, ok: boolean, seen: boolean): void {
    const said = `${dialog.kind}(${JSON.stringify(dialog.text.slice(0, 300))})`
    push(tab, tab.messages, { level: 'dialog', text: dialog.kind === 'confirm' ? `${said} → ${ok}` : said, at: Date.now() }, 'messages')
    if (seen) return
    tab.dialogs = [...tab.dialogs, said].slice(-DIALOGS_TOLD)
    tab.dialogCount++
  }

  setDebugging(tab: Tab, active: boolean): void {
    tab.debugging = active
    this.changed()
  }

  share(tab: Tab, conversationId: string | null): HostTab {
    if (!tab.userOwned) throw new HostError('browser-tab-owned', '只能共享你自己打开的标签页')
    const previous = owner(tab.conversationId)
    tab.conversationId = conversationId
    tab.permissionRefused = false
    if (conversationId !== null) tab.wasShared = true
    if (this.activeByConversation.get(previous) === tab.id) {
      const next = this.all().find((each) => each.id !== tab.id && owner(each.conversationId) === previous)
      if (next) this.activeByConversation.set(previous, next.id)
      else this.activeByConversation.delete(previous)
    }
    this.activeByConversation.set(owner(conversationId), tab.id)
    this.changed()
    return this.describe(tab)
  }

  // The tab is gone, from whichever side noticed first (the page closing, the view destroyed).
  remove(tabId: string): void {
    const tab = this.tabs.get(tabId)
    if (!tab) return
    this.tabs.delete(tabId)
    const key = owner(tab.conversationId)
    if (this.activeByConversation.get(key) === tabId) {
      const next = this.ofConversation(tab.conversationId).at(-1)
      if (next) this.activeByConversation.set(key, next.id)
      else this.activeByConversation.delete(key)
    }
    this.changed()
  }

  get(tabId: string): Tab {
    const tab = this.tabs.get(tabId)
    if (!tab || (tab.page.isClosed() && !tab.debugging)) throw new HostError('browser-tab-not-found', '标签页不存在')
    return tab
  }

  byPage(page: Page): Tab | null {
    for (const tab of this.tabs.values()) if (tab.page === page) return tab
    return null
  }

  // The tab was just used: it is the conversation's default from now on.
  touch(tab: Tab): void {
    if (this.activeByConversation.get(owner(tab.conversationId)) !== tab.id) {
      this.activeByConversation.set(owner(tab.conversationId), tab.id)
      this.changed()
    }
  }

  setViewport(tab: Tab, viewport: BrowserViewport | null): void {
    tab.viewport = viewport
    this.changed()
  }

  ofConversation(conversationId: string | null): Tab[] {
    return [...this.tabs.values()].filter((tab) => tab.conversationId === conversationId)
  }

  all(): Tab[] {
    return [...this.tabs.values()]
  }

  get size(): number {
    return this.tabs.size
  }

  list(): HostTab[] {
    return [...this.tabs.values()].map((tab) => this.describe(tab))
  }

  describe(tab: Tab): HostTab {
    const waitingFor = toCome.get(tab.page)?.()
    return {
      id: tab.id,
      conversationId: tab.conversationId,
      userOwned: tab.userOwned,
      debugging: tab.debugging,
      ...(tab.permissionRefused ? { permissionRefused: true } : {}),
      ...(tab.crashed ? { crashed: true } : {}),
      url: ((tab.debugging ? tab.attachment.address?.() : undefined) ?? tab.page.url()).slice(0, 4096),
      title: tab.title.slice(0, 500),
      loading: tab.loading,
      ...(waitingFor ? { waitingFor: waitingFor.slice(0, 4096) } : {}),
      active: this.activeByConversation.get(owner(tab.conversationId)) === tab.id,
      viewport: tab.viewport,
      createdAt: tab.createdAt
    }
  }

  // Another document is in the tab: the last one's title is not to stand over its address.
  moved(tab: Tab): void {
    tab.documents++
    tab.title = ''
    this.changed()
    void this.refreshTitle(tab)
  }

  // The same document has another address.
  addressed(): void {
    this.changed()
  }

  titled(tab: Tab, title: string): void {
    if (title === tab.title) return
    tab.title = title
    if (this.titlesHeld) { this.titleWaits = true; return }
    this.changed()
    this.holdTitles()
  }
  private titlesHeld = false
  private titleWaits = false
  private holdTitles(): void {
    this.titlesHeld = true
    setTimeout(() => {
      this.titlesHeld = false
      if (!this.titleWaits) return
      this.titleWaits = false
      this.changed()
      this.holdTitles()
    }, TITLES_EVERY_MS).unref()
  }

  // Read as well as told of (titled), as going back to a page tells of nothing.
  async refreshTitle(tab: Tab): Promise<void> {
    const { documents } = tab
    try {
      const title = tab.debugging && tab.attachment.title ? tab.attachment.title() : await tab.page.title()
      if (tab.documents === documents) this.titled(tab, title)
    } catch {
      // The page went away under us; its close event has the rest.
    }
  }

  console(tab: Tab, sinceNavigation: boolean): BrowserConsole {
    const mark = sinceNavigation ? tab.navigationMark : { messages: 0, errors: 0, failedRequests: 0 }
    return {
      messages: tab.messages.slice(mark.messages),
      errors: tab.errors.slice(mark.errors),
      failedRequests: tab.failedRequests.slice(mark.failedRequests)
    }
  }
}

// The user's own tabs are one group, keyed apart from any conversation's.
function owner(conversationId: string | null): string {
  return conversationId ?? ''
}

// Keeps the list to its limit; the navigation mark moves with the entries it points at.
function push<T>(tab: Tab, list: T[], entry: T, key: keyof Tab['navigationMark']): void {
  list.push(entry)
  if (list.length > CONSOLE_LIMIT) {
    list.shift()
    tab.navigationMark[key] = Math.max(0, tab.navigationMark[key] - 1)
  }
}
