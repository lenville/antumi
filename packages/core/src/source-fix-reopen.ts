import type { Task } from '@antumi/protocol'
import type { PullRequestService } from './pull-request-service'
import { Rejection } from './rejection'
import type { Reopen } from './source-fix-store'
import { reworkAlone, reworkIntro } from './source-rework'
import { sourceRunSent } from './source-run-reconcile'
import type { SourceUpdates } from './source-updates'

type Deps = {
  // Whether the task's agent has a session, and whether core's message under a ref is in or on its way.
  session(conversationId: string): string | null
  delivered(conversationId: string, ref: string): boolean
  resume(taskId: string): Promise<void>
  // core's own message under its ref (sendSourceRunMessage).
  say(conversationId: string, text: string, ref: string): Promise<void>
  prs(): Pick<PullRequestService, 'handoff'> | null
  updates(): Pick<SourceUpdates, 'refresh' | 'send' | 'unchanged'> | null
}

// Sends what core owes an automatic task's agent after the handover (SourceFixService.reopen): the
// task going on from review, or its agent starting again, first, neither the user taking over;
// then a pull request's feedback, or the rework's go-ahead with the issue's comments the agent has
// not had. True once it went or is on its way.
export function sourceFixReopener(deps: Deps): (task: Task, step: Reopen) => Promise<boolean> {
  return async (task, step) => {
    const conversationId = task.conversationId
    if (!conversationId) throw new Error('任务还没有会话')
    if (deps.delivered(conversationId, step.ref)) return true
    // A rework's comments are read and checked against the user's go-ahead before its agent wakes:
    // one edited since stops it with the task as it was, for the user to look at again.
    const target = { kind: 'task' as const, id: task.id }
    const updates = step.kind === 'rework' ? deps.updates() : null
    if (step.kind === 'rework') {
      if (!updates) throw new Rejection('source-comments-unavailable')
      // Comments sync on a timer of their own: what QA wrote as they sent it back is read first, so
      // the agent is never told there is nothing new before core has looked.
      const synced = await updates.refresh(target)
      if (synced.supported && (synced.problem !== null || (synced.refreshedAt ?? 0) < (step.at ?? 0))) {
        throw new Error(`事项的评论没能同步：${synced.problem ?? '还没有读到打回之后的评论'}`)
      }
      if (!updates.unchanged(target, step.comments ?? {})) throw new Rejection('source-comments-changed', '事项评论在你确认后被改过')
    }
    if (task.status === 'review' || deps.session(conversationId) === null) await deps.resume(task.id)
    if (step.kind === 'pull') {
      const prs = deps.prs()
      if (!prs) throw new Error('PR 服务尚未连接')
      await prs.handoff(task.id, step.repoPath, step.handoff, step.ids, { automatic: true, ref: step.ref, ...(step.more ? { more: step.more } : {}), ...(step.text ? { expected: step.text } : {}) })
      return deps.delivered(conversationId, step.ref)
    }
    if (!updates) throw new Rejection('source-comments-unavailable')
    // What was said on the issue, its images only told of: anyone may have written there.
    try {
      // Only the comments the user let go, as they read when they did.
      const delivery = await updates.send(target, step.requestId, Number.MAX_SAFE_INTEGER, { intro: reworkIntro(step.from, step.to), images: () => false, approved: step.comments ?? {} })
      return sourceRunSent(delivery.state)
    } catch (error) {
      if (!(error instanceof Rejection && error.reason === 'source-no-new-comments')) throw error
    }
    await deps.say(conversationId, reworkAlone(step.from, step.to), step.ref)
    return deps.delivered(conversationId, step.ref)
  }
}
