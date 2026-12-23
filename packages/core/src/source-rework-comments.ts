import type { SourceUpdateTarget, Task } from '@antumi/protocol'
import { Rejection } from './rejection'
import type { SourceUpdates } from './source-updates'

// What keeps an issue from being read may last: tried again after these, then at the last.
export const REWORK_READ_RETRY_MS = [10_000, 30_000, 60_000, 5 * 60_000] as const

type ReworkComments = ReturnType<SourceUpdates['pending']>

// What a rework would hand its agent, for the user's go-ahead, read now where the return is not yet
// among what was read. seen has the task's card name what is there now, if it still waits on the
// user, and asks for this again. A read may end at once with nothing read (tried too recently, another
// account), so what is asked for from there reads nothing: the two would call each other with nothing
// else in core getting a turn. It is read again a while later instead, or when the user looks.
export function reworkCommentsReader(deps: { updates(): Pick<SourceUpdates, 'pending' | 'refresh'> | null; seen(taskId: string): void }): (task: Pick<Task, 'id'>, since: number) => ReworkComments | null {
  // Tasks whose comments are behind: how often they were waited for, and the wait under way.
  const behind = new Map<string, { waits: number; timer: NodeJS.Timeout | null }>()
  const reading = new Set<string>()
  let looking = false
  const look = (id: string, reads: boolean) => {
    looking = !reads
    try { deps.seen(id) } catch (error) { console.error('[antumi-core] naming what a rework waits on failed:', error) }
    finally { looking = false }
  }
  const caughtUp = (id: string) => {
    clearTimeout(behind.get(id)?.timer ?? undefined)
    behind.delete(id)
  }
  const read = async (updates: Pick<SourceUpdates, 'refresh'>, target: SourceUpdateTarget) => {
    const { id } = target
    reading.add(id)
    await updates.refresh(target).catch(() => {})
    reading.delete(id)
    look(id, false)
    const left = behind.get(id)
    if (!left || left.timer) return
    left.timer = setTimeout(() => { left.timer = null; look(id, true) }, REWORK_READ_RETRY_MS[Math.min(left.waits++, REWORK_READ_RETRY_MS.length - 1)])
    left.timer.unref()
  }
  return (task, since) => {
    const updates = deps.updates()
    if (!updates) return null
    const target = { kind: 'task' as const, id: task.id }
    try {
      const pending = updates.pending(target, since)
      if (pending.synced) caughtUp(task.id)
      else if (!looking && !reading.has(task.id)) {
        if (!behind.has(task.id)) behind.set(task.id, { waits: 0, timer: null })
        void read(updates, target)
      }
      return pending
    } catch (error) {
      if (error instanceof Rejection && error.reason === 'source-none') return null
      throw error
    }
  }
}
