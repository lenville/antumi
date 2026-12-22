import { expect, it } from 'vitest'
import type { Conversation } from '@antumi/protocol'
import { harmonyBody, noticeTitle, pushText } from './notice-text'

const chat: Conversation = {
  id: '11111111-1111-4111-8111-111111111111', title: '/private/project sk-12345678901234567890123',
  titleLocked: false, agent: 'claude', workspacePath: '/private/project', projectPaths: ['/private/project'],
  managedWorkspace: false, sessionId: 'session', createdAt: 1, updatedAt: 1,
  chat: { turn: 'awaiting', request: { kind: 'approval', requestId: 'request', tool: 'Bash', decisions: ['allow'], title: 'rm -rf build', open: 1 } }
}

it('keeps the short push wording and never quotes approval commands', () => {
  expect(pushText('waiting')).toBe('有会话在等你确认或回答')
  expect(pushText('finishedAsking')).toBe('有会话本轮结束，并留了一个问题')
  expect(pushText('finished')).toBe('有会话本轮结束了')
  expect(pushText('crashed')).toBe('有会话的 Agent 意外退出了')
  expect(harmonyBody(chat, 'waiting')).toBe('在等你确认或回答')
})

it('preserves phone titles, redacts shared titles and limits quoted replies to 200 characters', () => {
  expect(noticeTitle(chat)).toBe(chat.title)
  expect(noticeTitle(chat, true)).toBe('project [已隐藏]')
  const done: Conversation = { ...chat, lastTurn: { stageId: 's', id: 'turn', state: 'completed' } }
  const body = harmonyBody(done, 'finished', () => '**Result** ' + chat.title + '📎'.repeat(250))
  expect(body).toMatch(/^Result project \[已隐藏\]/)
  expect([...body]).toHaveLength(200)
  expect(body.endsWith('…')).toBe(true)
})
