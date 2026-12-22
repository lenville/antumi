import { create } from 'zustand'
import { BACKGROUND_ASSISTANT_PREFIX, chatItemKey, type ConversationSearchMessage } from '@antumi/protocol'
import type { FindTarget } from './chat-find'

// A search outside a chat that found words in it: the chat opens its find on them when it shows,
// at the message they were found in when the search says which. One at a time, so a request the
// chat never took cannot pile up behind a newer one.
export type ChatFindRequest = { query: string; target: FindTarget | null }

const useRequestStore = create<{ conversationId: string; request: ChatFindRequest } | { conversationId: null; request: null }>()(() => ({ conversationId: null, request: null }))

// Background replies have their own item id instead of the ref of a user message.
export function findTarget(message: ConversationSearchMessage | undefined): FindTarget | null {
  if (!message) return null
  const id = message.role === 'assistant' && message.ref.startsWith(BACKGROUND_ASSISTANT_PREFIX) ? message.ref : `u:${message.ref}`
  return { entryKey: `item:${chatItemKey({ stageId: message.stageId, id })}`, role: message.role }
}

export function requestChatFind(conversationId: string, query: string, message?: ConversationSearchMessage): void {
  useRequestStore.setState(query.trim()
    ? { conversationId, request: { query, target: findTarget(message) } }
    : { conversationId: null, request: null })
}

export function pendingChatFind(conversationId: string): ChatFindRequest | null {
  const state = useRequestStore.getState()
  return state.conversationId === conversationId ? state.request : null
}

export function useChatFindRequest(conversationId: string): ChatFindRequest | null {
  return useRequestStore((s) => (s.conversationId === conversationId ? s.request : null))
}

export function takeChatFindRequest(conversationId: string): void {
  if (useRequestStore.getState().conversationId === conversationId) useRequestStore.setState({ conversationId: null, request: null })
}
