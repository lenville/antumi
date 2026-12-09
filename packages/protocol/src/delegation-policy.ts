import { delegatesUnattended } from './agent-permissions'
import type { AgentProfile, DelegationMode } from './agent-profile'
import { isLocked } from './channel'
import { hasReadOnlyFence, type Conversation } from './conversation'

// A routine's run, or an answer to a chat platform's asker, delegates only as an agent the user
// lets delegate with nobody watching; one locked down for an asker never does.
// profile: the saved agent the conversation runs as, as it is now, since the user may have taken
// that back; left out, the one frozen on the conversation when it started.
export function canDelegate(conversation: Conversation, squadTask = false, profile: Pick<AgentProfile, 'permissions'> | null = conversation.profile ?? null): boolean {
  // No automatic analysis, the hub included: it may run where nobody watches, and what it hands out
  // would start as watched, none of its fences with it.
  return !conversation.autoInvestigationId && !isLocked(conversation) && !conversation.parentConversationId && !conversation.discussionId
    && !conversation.squadRunId && (!(conversation.routineId || conversation.channel) || Boolean(profile && delegatesUnattended(profile))) && !conversation.helperOf && !squadTask && conversation.archivedAt == null
}

export function callerReadOnly(conversation: Pick<Conversation, 'workspaceReadOnly' | 'planOnly' | 'chatOptions'>): boolean {
  return Boolean(conversation.workspaceReadOnly || conversation.planOnly)
    || ['plan', 'readOnly'].includes(conversation.chatOptions?.permissionMode ?? '')
}

// Whether what a caller hands out is fenced in its agent's read-only mode rather than told to read:
// the caller itself reads in a read-only mode, plans, or is fenced. One that only reads by its
// instructions hands its members its own mode, and its instructions.
export function callerFenced(conversation: Pick<Conversation, 'workspaceReadOnly' | 'readOnlyByInstruction' | 'planOnly' | 'chatOptions'>): boolean {
  return hasReadOnlyFence(conversation) || Boolean(conversation.planOnly)
    || ['plan', 'readOnly'].includes(conversation.chatOptions?.permissionMode ?? '')
}

// Most to least left to the agent. Planning and reading change nothing, so they are least.
const WIDEST_FIRST = ['bypass', 'auto', 'acceptEdits', 'ask'] as const
const breadth = (mode: string) => {
  const at = WIDEST_FIRST.findIndex((each) => each === mode)
  return at < 0 ? WIDEST_FIRST.length : at
}

// The mode a caller works in as far as it may go: everything allowed without leave for it is
// accepting edits, and none set is asking.
export function callerMode(mode: string | null | undefined, allowsBypass: boolean): string {
  return mode === 'bypass' && !allowsBypass ? 'acceptEdits' : mode ?? 'ask'
}

export type CallerModeBlocker = 'mode-wider-than-caller'

// Whether a caller may name this mode for what it hands out (a member, a task, a team): never one
// wider than its own now, as it gives only what the user let it have.
export function checkCallerMode(picked: DelegationMode, caller: string | null | undefined, allowsBypass: boolean): CallerModeBlocker | null {
  return breadth(picked) < breadth(callerMode(caller, allowsBypass)) ? 'mode-wider-than-caller' : null
}

// What a member, a handed-out task or a team works in, the first of: the mode the user set on the
// agent, which may be wider than the caller's, as it is the user's word and not the caller's; the
// one the caller named, never wider than its own now; the caller's own. A mode its agent lacks falls
// to the next one down it has, asking at least. offered: the modes its agent can work in.
export function handedOutMode({ user = null, picked = null, caller, allowsBypass, offered }: {
  user?: DelegationMode | null; picked?: DelegationMode | null; caller: string | null | undefined; allowsBypass: boolean; offered: readonly string[]
}): string {
  const own = callerMode(caller, allowsBypass)
  const mode = user ?? (picked && breadth(picked) >= breadth(own) ? picked : own)
  const from = breadth(mode)
  return WIDEST_FIRST.slice(Math.min(from, WIDEST_FIRST.length - 1)).find((each) => offered.includes(each)) ?? 'ask'
}
