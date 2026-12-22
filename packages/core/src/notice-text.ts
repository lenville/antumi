import { homedir } from 'node:os'
import path from 'node:path'
import type { Conversation, ConversationAlert } from '@antumi/protocol'
import { redact, withoutMachinePaths } from './channel-output'
import { noticeExcerpt } from './notice-excerpt'

export type TurnReply = (conversationId: string, turn: { stageId: string; id: string }) => string

export const alertText = {
  waiting: '在等你确认或回答',
  finished: '本轮结束了',
  finishedAsking: '本轮结束，并留了一个问题',
  crashed: 'Agent 意外退出了',
  workFailed: '工作失败了'
}

export const pushText = (alert: keyof typeof alertText) => (alert === 'crashed' ? '有会话的 ' : '有会话') + alertText[alert]

export function noticeTitle(conversation: Conversation, sanitize = false): string {
  return sanitize ? quoted(conversation, conversation.title) : conversation.title.slice(0, 200)
}

// Only a question or the final reply. An approval's command stays on the computer.
export function harmonyBody(conversation: Conversation, alert: ConversationAlert, turnReply?: TurnReply): string {
  const request = conversation.chat?.request
  const question = () => (request?.kind === 'question' ? quoted(conversation, request.title) : '')
  switch (alert) {
    case 'crashed':
      return 'Agent 意外退出了'
    case 'waiting': {
      const asked = question()
      return asked ? `等你回答：${asked}` : '在等你确认或回答'
    }
    case 'finishedAsking': {
      const asked = question()
      return asked ? `留了一个问题：${asked}` : '本轮结束，留了一个问题'
    }
    case 'finished': {
      const turn = conversation.lastTurn
      const reply = turn ? turnReply?.(conversation.id, turn) : ''
      return (reply && quoted(conversation, reply)) || '本轮结束了'
    }
  }
}

// Without anything that looks like a secret, or where things are on this computer.
function quoted(conversation: Conversation, text: string): string {
  const roots = conversation.projectPaths.map((root) => ({ root, name: path.basename(root) }))
  return noticeExcerpt(redact(withoutMachinePaths(text, homedir(), roots)).text)
}
