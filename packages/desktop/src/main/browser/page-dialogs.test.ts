import { EventEmitter } from 'node:events'
import type { WebContents } from 'electron'
import { describe, expect, it, vi } from 'vitest'
import { type AnswerDialog, type PageDialog, takePageDialogs, TabDialogs, type TabDialogState } from './page-dialogs'

const never = new AbortController().signal
const confirm = { kind: 'confirm', site: 'shop.example', text: 'Delete it?' } as const

describe('page dialogs', () => {
  function page(answer: AnswerDialog, refused?: (dialog: PageDialog) => void) {
    const contents = new EventEmitter()
    const electrons = vi.fn()
    contents.on('-run-dialog', electrons)
    takePageDialogs(contents as unknown as WebContents, answer, refused)
    type Above = { origin: string; parent: Above | null }
    const raise = (dialogType: string, messageText: string, origin: string | null = 'https://shop.example', parent: Above | null = null) => {
      const reply = vi.fn()
      const frame = { origin, parent, processId: 1, routingId: 1, detached: false, gone: false, isDestroyed: () => frame.gone }
      contents.emit('-run-dialog', { frame: origin === null ? null : frame, dialogType, messageText }, reply)
      return Object.assign(reply, { frame })
    }
    return { contents, raise, electrons }
  }

  it('takes them from Electron, with the site of the frame that asks', async () => {
    const seen: unknown[] = []
    const { raise, electrons } = page((dialog) => { seen.push(dialog); return dialog.kind === 'confirm' })
    const replies = [raise('confirm', 'Delete it?'), raise('alert', 'x'.repeat(5000), 'null'), raise('alert', 'gone', null)]
    await expect.poll(() => replies.map((reply) => reply.mock.calls)).toEqual([[[true, '']], [[false, '']], [[false, '']]])
    expect(electrons).not.toHaveBeenCalled()
    expect(seen).toEqual([confirm, { kind: 'alert', site: '', text: 'x'.repeat(2000) }])
  })

  it('answers another site\'s frame no there and then, as it may be gone before anyone does', () => {
    const answer = vi.fn(() => true)
    const refused = vi.fn()
    const { raise } = page(answer, refused)
    const top = { origin: 'https://shop.example', parent: null }
    const replies = [
      raise('alert', 'ad', 'https://ad.example', top),
      raise('confirm', 'sandboxed', 'null', { origin: 'null', parent: null }),
      raise('alert', 'inside an ad', 'https://shop.example', { origin: 'https://ad.example', parent: top })
    ]
    for (const reply of replies) expect(reply.mock.calls).toEqual([[false, '']])
    expect(refused.mock.calls).toEqual([
      [{ kind: 'alert', site: 'ad.example', text: 'ad' }], [{ kind: 'confirm', site: '', text: 'sandboxed' }], [{ kind: 'alert', site: 'shop.example', text: 'inside an ad' }]])
    expect(answer).not.toHaveBeenCalled()
  })

  it('asks for a frame of the page\'s own site', async () => {
    const { raise } = page(() => true)
    const reply = raise('confirm', 'Delete it?', 'https://shop.example', { origin: 'https://shop.example', parent: null })
    await expect.poll(() => reply.mock.calls).toEqual([[true, '']])
  })

  it('answers no there and then when they are called off', () => {
    const { contents, raise } = page(() => new Promise(() => {}))
    const reply = raise('confirm', '1')
    contents.emit('-cancel-dialogs')
    expect(reply.mock.calls).toEqual([[false, '']])
  })

  it('never answers a frame that is gone, which would take the app down', async () => {
    vi.useFakeTimers()
    try {
      let answered = 0
      const { raise } = page((_dialog, signal) => new Promise((resolve) => signal.addEventListener('abort', () => { answered++; resolve(true) }, { once: true })))
      const replies = [raise('alert', 'removed'), raise('alert', 'destroyed'), raise('alert', 'moved on')]
      replies[0]!.frame.detached = true
      replies[1]!.frame.gone = true
      replies[2]!.frame.routingId = 2
      await vi.advanceTimersByTimeAsync(2000)
      expect(answered).toBe(3)
      for (const reply of replies) expect(reply).not.toHaveBeenCalled()
      expect(vi.getTimerCount()).toBe(0)
    } finally { vi.useRealTimers() }
  })

  it('asks one at a time, and answers no those called off, asked yet or not', async () => {
    const answers: Array<(ok: boolean) => void> = []
    const { contents, raise } = page((_dialog, signal) => new Promise((resolve) => {
      answers.push(resolve)
      signal.addEventListener('abort', () => resolve(false), { once: true })
    }))
    const first = raise('confirm', '1')
    const second = raise('confirm', '2')
    await expect.poll(() => answers.length).toBe(1)
    answers[0]!(true)
    await expect.poll(() => answers.length).toBe(2)
    expect(first).toHaveBeenCalledWith(true, '')
    contents.emit('-cancel-dialogs')
    const third = raise('confirm', '3')
    await expect.poll(() => answers.length).toBe(3)
    answers[2]!(true)
    await expect.poll(() => third.mock.calls.length).toBe(1)
    expect(second.mock.calls).toEqual([[false, '']])
  })
})

describe('a tab\'s dialogs', () => {
  function tab() {
    const told: TabDialogState[] = []
    let now = 0
    const dialogs = new TabDialogs((state) => told.push(state), () => now)
    return { dialogs, told, later: (ms: number) => { now += ms } }
  }

  it('waits for the user, and stops when they say so, until another page', async () => {
    const { dialogs, told } = tab()
    const first = dialogs.answer('t', confirm, true, never)
    expect(told.at(-1)).toEqual({ tabId: 't', asked: { ...confirm, id: 1, again: false }, missed: null })
    dialogs.reply('t', 99, false, true)
    dialogs.reply('t', 1, true, false)
    expect(await first).toBe(true)
    expect(told.at(-1)!.asked).toBeNull()
    const second = dialogs.answer('t', confirm, true, never)
    expect(told.at(-1)!.asked!.again).toBe(true)
    dialogs.reply('t', 2, false, true)
    expect(await second).toBe(false)
    expect(dialogs.answer('t', confirm, true, never)).toBe(false)
    dialogs.moved('t', true)
    expect(dialogs.answer('t', confirm, true, never)).toBe(false)
    dialogs.moved('t', false)
    void dialogs.answer('t', confirm, true, never)
    expect(told.at(-1)!.asked).toMatchObject({ again: false })
  })

  it('answers no where the user is not asked, telling of it no faster than can be read', async () => {
    const { dialogs, told, later } = tab()
    for (let i = 0; i < 50; i++) expect(dialogs.answer('t', { ...confirm, text: String(i) }, false, never)).toBe(false)
    expect(told).toEqual([{ tabId: 't', asked: null, missed: { ...confirm, text: '0' } }])
    later(1000)
    void dialogs.answer('t', { ...confirm, text: 'later' }, false, never)
    expect(told.at(-1)!.missed!.text).toBe('later')
    dialogs.moved('t', true)
    expect(told.at(-1)).toEqual({ tabId: 't', asked: null, missed: null })
  })

  it('lets go of one waiting when the page is needed, or gone', async () => {
    const { dialogs, told } = tab()
    const waiting = dialogs.answer('t', confirm, true, never)
    dialogs.dismiss('t')
    expect(await waiting).toBe(false)
    expect(told.at(-1)).toEqual({ tabId: 't', asked: null, missed: confirm })
    const page = new AbortController()
    const gone = dialogs.answer('t', confirm, true, page.signal)
    page.abort()
    expect(await gone).toBe(false)
    const closed = dialogs.answer('t', confirm, true, never)
    dialogs.forget('t')
    expect(await closed).toBe(false)
    expect(dialogs.state('t')).toEqual({ tabId: 't', asked: null, missed: null })
  })
})
