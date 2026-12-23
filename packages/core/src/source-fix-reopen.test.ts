import { describe, expect, it } from 'vitest'
import { Task } from '@antumi/protocol'
import { sourceFixReopener } from './source-fix-reopen'
import type { Reopen } from './source-fix-store'

const task = Task.parse({ id: 't', title: 'Fix', details: 'd', status: 'review', repos: [], dependsOn: [], agent: 'codex', createdAt: 0, updatedAt: 0, conversationId: 'c' })
const rework: Reopen = { kind: 'rework', ref: 'source-rework:r:2', requestId: 'req', from: 'Resolved', to: 'Reopened', at: 1, tries: 0, comments: { c1: 'digest' } }

function reopener(unchanged: boolean) {
  const resumed: string[] = []
  const sent: string[] = []
  const reopen = sourceFixReopener({
    session: () => 'session',
    delivered: () => false,
    resume: async (id) => { resumed.push(id) },
    say: async () => {},
    prs: () => null,
    updates: () => ({
      refresh: async () => ({}) as never,
      pending: () => ({ synced: true, problem: null, comments: {}, shown: [] }),
      unchanged: () => unchanged,
      send: async (_target, requestId) => { sent.push(requestId); return { state: 'submitted' } as never }
    })
  })
  return { reopen, resumed, sent }
}

describe('sourceFixReopener', () => {
  it('hands pull request feedback back only as the user read it', async () => {
    const asked: unknown[] = []
    const reopen = sourceFixReopener({
      session: () => 'session', delivered: () => asked.length > 0, resume: async () => {}, say: async () => {}, updates: () => null,
      prs: () => ({ handoff: async (...args: unknown[]) => { asked.push(args[4]) } }) as never
    })
    await reopen(task, { kind: 'pull', ref: 'p', repoPath: '/repo', number: 3, handoff: 'reviews', ids: ['r1'], text: 'digest', tries: 0 })
    expect(asked).toEqual([{ automatic: true, ref: 'p', expected: 'digest' }])
  })
  it('checks a rework\'s comments against the go-ahead before its agent wakes', async () => {
    const changed = reopener(false)
    await expect(changed.reopen(task, rework)).rejects.toMatchObject({ reason: 'source-comments-changed' })
    expect(changed.resumed).toEqual([])
    expect(changed.sent).toEqual([])
    const same = reopener(true)
    await same.reopen(task, rework)
    expect(same.resumed).toEqual(['t'])
    expect(same.sent).toEqual(['req'])
  })
})
