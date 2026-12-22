import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, it, vi } from 'vitest'
import { type RpcConnection } from '@antumi/protocol'
import { useChat } from '../chat-state'
import { useCore } from '../core-store'
import { ConversationHandoffDialog, handoffFromConversation, lastReplyText, type ConversationHandoff } from './ConversationHandoffDialog'

const CONVERSATION_ID = '00000000-0000-4000-8000-000000000001'
const SQUAD_ID = '00000000-0000-4000-8000-000000000004'
const PROFILE_ID = '00000000-0000-4000-8000-000000000003'

let sent: { method: string; params: Record<string, unknown> }[] = []

function fakeRpc(): Pick<RpcConnection, 'call'> {
  return {
    call: (method: string, params: Record<string, unknown>) => {
      sent.push({ method, params })
      return Promise.resolve({ id: 'task-1' })
    }
  } as unknown as Pick<RpcConnection, 'call'>
}

const handoff = (patch: Partial<ConversationHandoff> = {}): ConversationHandoff => ({
  title: '每日代码审查', instruction: '修复审查发现的问题', result: '发现 3 个问题',
  repos: ['/work/app'], target: 'codex', autoStart: true, ...patch
})

beforeEach(() => {
  sent = []
  useChat.setState({}, true)
  useCore.setState({ error: null })
})

it('hands a team the run as a pending task, and never starts it', async () => {
  await handoffFromConversation(fakeRpc(), handoff({ target: `squad:${SQUAD_ID}` }))
  expect(sent.map((entry) => entry.method)).toEqual(['tasks.create'])
  expect(sent[0]?.params).toMatchObject({ title: '每日代码审查 · 移交处理', squadId: SQUAD_ID, repos: ['/work/app'] })
  const details = String(sent[0]?.params.details)
  expect(details).toContain('修复审查发现的问题')
  expect(details).toContain('发现 3 个问题')
  expect(details).toContain('来自定时任务「每日代码审查」')
})

it('starts a bare agent at once in the unattended mode', async () => {
  await handoffFromConversation(fakeRpc(), handoff())
  expect(sent.map((entry) => entry.method)).toEqual(['tasks.create', 'tasks.start'])
  expect(sent[0]?.params).toMatchObject({ title: '每日代码审查 · 移交处理', agent: 'codex' })
  // The mode goes as an unattended start so core resolves it, not as a raw permissionMode that a
  // bypass setting would have refused.
  expect(sent[1]?.params).toEqual({ id: 'task-1', unattended: true })
})

it('keeps a handed-off task pending when the user starts it', async () => {
  await handoffFromConversation(fakeRpc(), handoff({ target: `profile:${PROFILE_ID}`, autoStart: false }))
  expect(sent.map((entry) => entry.method)).toEqual(['tasks.create'])
  expect(sent[0]?.params).toMatchObject({ profileId: PROFILE_ID })
})

it('hands nothing on a target the picker does not name', async () => {
  expect(await handoffFromConversation(fakeRpc(), handoff({ target: 'not-a-target' }))).toBeNull()
  expect(sent).toEqual([])
})

it('cuts a long routine name so the task title stays within the 200-char limit', async () => {
  await handoffFromConversation(fakeRpc(), handoff({ title: '审'.repeat(200) }))
  const title = String(sent[0]?.params.title)
  expect(title).toHaveLength(200)
  expect(title.startsWith('审'.repeat(193))).toBe(true)
  expect(title.endsWith(' · 移交处理')).toBe(true)
})

it('keeps the made task and says why it did not start, instead of risking a second one', async () => {
  const rpc = {
    call: (method: string, params: Record<string, unknown>) => {
      sent.push({ method, params })
      if (method === 'tasks.start') return Promise.reject(new Error('全部放行需要先在设置中开启'))
      return Promise.resolve({ id: 'task-1' })
    }
  } as unknown as Pick<RpcConnection, 'call'>
  const id = await handoffFromConversation(rpc, handoff())
  expect(id).toBe('task-1')
  expect(sent.map((entry) => entry.method)).toEqual(['tasks.create', 'tasks.start'])
  expect(useCore.getState().error).toBe('全部放行需要先在设置中开启')
})

it('carries the conversation’s latest reply', () => {
  useChat.setState({
    [CONVERSATION_ID]: {
      before: null,
      items: [
        { id: 'a1', stageId: 's1', revision: 1, at: 1, kind: 'assistant', text: '审查结果', streaming: false },
        { id: 'u1', stageId: 's1', revision: 1, at: 2, kind: 'user', text: '继续', images: [] }
      ]
    }
  })
  expect(lastReplyText(CONVERSATION_ID)).toBe('审查结果')
  useChat.setState({}, true)
  expect(lastReplyText(CONVERSATION_ID)).toBe('')
})

it('renders the dialog over the run’s result', () => {
  const markup = renderToStaticMarkup(createElement(ConversationHandoffDialog, {
    conversation: { id: CONVERSATION_ID, projectPaths: ['/work/app'] },
    routine: { id: '00000000-0000-4000-8000-000000000007', title: '每日代码审查' },
    onClose: vi.fn()
  }))
  expect(markup).toContain('移交为任务')
  expect(markup).toContain('选择智能体或团队')
})