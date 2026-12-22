import { describe, expect, it } from 'vitest'
import type { ChatItem } from '@antumi/protocol'
import type { ChatRecord, ChatStageOptions } from '../../chat-driver'
import { CodexAppServer } from './codex-app-server'

const OPTIONS: ChatStageOptions = { cwd: '/work/repo', extraDirs: [], resume: null, promptSuggestions: true }
type Frame = { id?: string | number; method?: string; params?: Record<string, unknown> }

// Plays the host: what the driver owes goes out and is applied, what Codex answers comes in.
class Rig {
  readonly driver: CodexAppServer
  readonly sent: Frame[] = []
  private at = 0
  constructor(options: ChatStageOptions = OPTIONS) {
    this.driver = new CodexAppServer('stage-1', options)
  }
  record(record: ChatRecord) { this.driver.apply(record) }
  in(frame: unknown) { this.record({ dir: 'in', at: ++this.at, frame }) }
  pump(): Frame[] {
    const frames = this.driver.due().filter((frame): frame is Frame => typeof frame === 'object' && frame !== null)
    for (const frame of frames) {
      this.sent.push(frame)
      this.record({ dir: 'out', at: ++this.at, frame })
    }
    return frames
  }
  start() {
    this.pump()
    this.in({ id: 'antumi-init', result: {} })
    const frames = this.pump()
    const thread = frames.find((frame) => frame.method === 'thread/start')
    this.in({ id: thread?.id, result: { thread: { id: 'T1' }, model: 'gpt-5' } })
    for (const frame of frames) {
      if (frame.method === 'model/list') this.in({ id: frame.id, result: { data: [] } })
      if (frame.method === 'config/read') this.in({ id: frame.id, result: { config: {} } })
      if (frame.method === 'skills/list') this.in({ id: frame.id, result: { data: [{ skills: [] }] } })
    }
    this.pump()
  }
  turn(id: string) {
    const message = this.driver.send('hello', [])
    this.record({ dir: 'out', at: ++this.at, frame: message.logged, ref: `r-${id}` })
    this.in({ method: 'turn/started', params: { threadId: 'T1', turn: { id } } })
    this.in({ method: 'item/completed', params: { threadId: 'T1', item: { type: 'agentMessage', id: `m-${id}`, text: 'done' } } })
    this.in({ method: 'turn/completed', params: { threadId: 'T1', turn: { id, status: 'completed' } } })
  }
  forkAsked(): Frame | undefined { return this.sent.findLast((frame) => frame.method === 'thread/fork') }
  openFork() {
    const fork = this.pump().find((frame) => frame.method === 'thread/fork')
    this.in({ id: fork?.id, result: { thread: { id: 'F1' }, model: 'gpt-5' } })
    this.in({ method: 'thread/started', params: { thread: { id: 'F1' } } })
    return this.pump().find((frame) => frame.method === 'turn/start')
  }
  answer(text: string, status = 'completed') {
    this.in({ method: 'turn/started', params: { threadId: 'F1', turn: { id: 'FT1' } } })
    this.in({ method: 'item/completed', params: { threadId: 'F1', item: { type: 'agentMessage', id: 'fm', text } } })
    this.in({ method: 'turn/completed', params: { threadId: 'F1', turn: { id: 'FT1', status } } })
  }
}
const kinds = (items: ChatItem[]) => items.map((item) => item.kind)

describe('Codex next-message prediction', () => {
  it('forks the thread in prediction mode once a turn completes, and asks the fork read-only', () => {
    const rig = new Rig()
    rig.start()
    expect(rig.pump()).toEqual([])
    rig.turn('t1')
    const fork = rig.pump().find((frame) => frame.method === 'thread/fork')
    expect(fork?.params).toEqual({ threadId: 'T1', ephemeral: true, excludeTurns: true, experimentalPredictionMode: true })
    rig.in({ id: fork?.id, result: { thread: { id: 'F1' }, model: 'gpt-5' } })
    const ask = rig.pump().find((frame) => frame.method === 'turn/start')
    expect(ask?.params).toMatchObject({ threadId: 'F1', approvalPolicy: 'never', sandboxPolicy: { type: 'readOnly' } })
    expect(rig.pump()).toEqual([])
  })

  it('offers the fork’s answer as the suggestion, without a turn or a message of the chat', () => {
    const rig = new Rig()
    rig.start()
    rig.turn('t1')
    const before = kinds(rig.driver.items.list())
    rig.openFork()
    rig.answer('Now run the tests')
    expect(rig.driver.suggestion()).toBe('Now run the tests')
    expect(rig.driver.activity()).toBe('idle')
    expect(kinds(rig.driver.items.list())).toEqual(before)
    expect(JSON.stringify(rig.driver.items.list())).not.toContain('Predict the message')
    expect(rig.pump()).toEqual([])
  })

  it('keeps nothing of the fork in the log', () => {
    const rig = new Rig()
    rig.start()
    rig.turn('t1')
    rig.openFork()
    expect(rig.driver.logged({ id: 'antumi-predict-fork:t1', result: { thread: { id: 'F1' } } })).toBeNull()
    for (const method of ['thread/started', 'turn/started', 'item/completed', 'turn/completed']) {
      expect(rig.driver.logged({ method, params: { threadId: 'F1', turn: { id: 'FT1' } } })).toBeNull()
    }
  })

  it.each([
    ['NONE', null],
    ['none.', null],
    ['   ', null],
    ['“Run the tests”', 'Run the tests'],
    ['Run the tests\nthen commit', 'Run the tests then commit']
  ])('reads %j as %j', (text, expected) => {
    const rig = new Rig()
    rig.start()
    rig.turn('t1')
    rig.openFork()
    rig.answer(text)
    expect(rig.driver.suggestion()).toBe(expected)
  })

  it('drops the suggestion when a message is sent, and ignores a late answer', () => {
    const rig = new Rig()
    rig.start()
    rig.turn('t1')
    rig.openFork()
    rig.answer('Now run the tests')
    rig.turn('t2')
    expect(rig.driver.suggestion()).toBeNull()

    const late = new Rig()
    late.start()
    late.turn('t1')
    late.openFork()
    late.turn('t2')
    late.answer('Stale guess')
    expect(late.driver.suggestion()).toBeNull()
    expect(late.driver.activity()).toBe('idle')
  })

  it('asks once per turn, and not for a turn that failed or was interrupted', () => {
    const rig = new Rig()
    rig.start()
    rig.turn('t1')
    rig.openFork()
    rig.answer('x')
    expect(rig.pump()).toEqual([])

    const failed = new Rig()
    failed.start()
    failed.in({ method: 'turn/completed', params: { threadId: 'T1', turn: { id: 'tf', status: 'interrupted' } } })
    expect(failed.pump()).toEqual([])
  })

  it('does not retry a fork Codex refused', () => {
    const rig = new Rig()
    rig.start()
    rig.turn('t1')
    const fork = rig.pump().find((frame) => frame.method === 'thread/fork')
    rig.in({ id: fork?.id, error: { code: -32600, message: 'nope' } })
    expect(rig.pump()).toEqual([])
    expect(rig.driver.suggestion()).toBeNull()
    expect(rig.driver.ready()).toBe(true)
  })

  it('answers a request the fork makes with an error, and shows no approval', () => {
    const rig = new Rig()
    rig.start()
    rig.turn('t1')
    rig.openFork()
    rig.in({ id: 77, method: 'item/commandExecution/requestApproval', params: { threadId: 'F1', itemId: 'c', command: 'ls' } })
    expect(kinds(rig.driver.items.list())).not.toContain('approval')
    expect(rig.pump()).toContainEqual({ id: 77, error: { code: -32601, message: 'Antumi does not handle this request' } })
  })

  it('asks for nothing when the setting is off, and follows it as it changes', () => {
    const rig = new Rig({ ...OPTIONS, promptSuggestions: false })
    rig.start()
    rig.turn('t1')
    expect(rig.pump()).toEqual([])
    expect(rig.driver.pauseSuggestions?.(false)).toEqual([])
    rig.turn('t2')
    rig.openFork()
    rig.answer('Go on')
    expect(rig.driver.suggestion()).toBe('Go on')
    rig.driver.pauseSuggestions?.(true)
    expect(rig.driver.suggestion()).toBeNull()
    rig.turn('t3')
    expect(rig.pump()).toEqual([])
  })

  it('does not predict in a locked-down stage', () => {
    const rig = new Rig({ ...OPTIONS, lockdown: true })
    rig.start()
    rig.turn('t1')
    expect(rig.pump()).toEqual([])
  })
})
