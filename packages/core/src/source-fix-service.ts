import path from 'node:path'
import { createHash, randomUUID } from 'node:crypto'
import { checkAcceptOnMerge, withoutInvisible, type Conversation, type PullRequestLink, type RepoChanges, type SourceComment, type SourceFixApproval, type SourceFixInfo, type SourceReport, type SourceSnapshot, type SourceTaskProposal, type SourceTransitions, type SquadRun, type Task, type TaskSource } from '@antumi/protocol'
import { Rejection } from './rejection'
import { handoffDigest } from './pull-request-service'
import type { InvestigationRun } from './source-investigation-store'
import type { TaskCreationLink } from './task-store'
import { SourceFixStore, type FixRecord, type Reopen } from './source-fix-store'
import { CONTINUE_INSTRUCTION, continueRefFor, reconcile, runFacts, type RunVerdict, type SourceRunChecks, type SourceRunFacts } from './source-run-reconcile'
import { SOURCE_RUN_EVENT, type SourceRunEvents } from './source-run-events'
import { EXPIRED_MESSAGE, REPLY_GOING_ON, REVIEW_MESSAGE, blockedMessage, retryingMessage, unaskedMessage, undeliveredMessage, waitingMessage, type QuestionDesk } from './source-question-loop'
import type { SourceQuestion } from './source-question-store'
import { fitsOneSend } from './source-updates'
import { HANDBACK_IDS, PULL_VERDICTS, decide, handoffFacts, pullKey, reworkRef, statusName, type HandoffFacts, type PullHandbacks, type ReworkVerdict } from './source-rework'

export type Delivery = { urls: string[]; local: string[] }
export type FixContext = { source: TaskSource; snapshot: SourceSnapshot; facts: SourceTransitions | null; dryRun?: boolean }

type Deps = {
  candidates(): InvestigationRun[]
  // Whether the source still lets core advance the run; null while it cannot tell (a refresh
  // failed, or none came since a restart), which waits a round rather than hands the run over.
  allowed(run: InvestigationRun): boolean | null
  task(id: string): Task | null
  conversation(task: Task): Conversation | null
  squadState?(task: Task): SquadRun['state'] | undefined
  capacity(proposal: SourceTaskProposal, conversationId?: string | null): boolean
  canClaim?(run: InvestigationRun): boolean
  reservedTask?(id: string): Task | null
  validate(proposal: SourceTaskProposal, run: InvestigationRun): Promise<void>
  prepare(run: InvestigationRun): Promise<FixContext>
  create(run: InvestigationRun, context: FixContext, proposal: SourceTaskProposal, link: TaskCreationLink): Promise<Task>
  start(task: Task, run: InvestigationRun): Promise<void>
  taskReport(task: Task): SourceReport | null
  // Whether the issue says something else now than the text the task keeps as approved.
  issueMoved?(task: Task): boolean
  receipt(task: Task): 'submitted' | 'uncertain' | null
  revision(task: Task): Promise<string>
  check(task: Task): Promise<string[] | null>
  repair(task: Task, text: string, ref: string): Promise<void>
  // urls: the pull requests; local: the task branches left unpushed where there is no host to open one on.
  // report: the summary the user let go, which is what goes out, whatever was saved since.
  deliver(task: Task, report: SourceReport): Promise<Delivery>
  finish(task: Task, delivery: Delivery, report: SourceReport): void
  transferred(run: InvestigationRun, task: Task): void
  changed(id: string, info: SourceFixInfo): void
  events?: SourceRunEvents
  // Reading the issue while the task works, and core's own stop and go-ahead when it changed.
  checks?: SourceRunChecks
  stopTurn?(task: Task): Promise<void>
  sent?(task: Task, ref: string): boolean
  // Starts the task's agent again where core's stop ended its process, so going on is not the user's to do.
  resume?(task: Task): Promise<void>
  // Asking on the issue when the task's agent needs input, by the report it saved.
  questions?: QuestionDesk
  // After the handover: whether the writes its status change asked for are done with, so the issue
  // is read as they left it.
  writebackSettled?(task: Task): boolean
  // Antumi's latest write of the issue's status for the task, by a rule or by hand: whether it is
  // still under way, a key that changes each time one lands, and the status it left (when sent).
  statusWrite?(task: Task): { pending: boolean; key: string; result: string | null } | null
  // The source's dry run and whether an issue shared with others counts as the user's.
  writebackOptions?(run: InvestigationRun): { dryRun: boolean; sharedCounts: boolean }
  now?(): number
  // Sends the agent what core owes it after the handover, the task going on from review (or its
  // agent starting again) first: not the user taking over. True once it went or is on its way.
  reopen?(task: Task, step: Reopen): Promise<boolean>
  // A rework request the user's go-ahead no longer covers: its comment batches not yet sent are dropped.
  dropRequest?(requestId: string): void
  // The task's pull requests as core last polled them; the host is not asked for this.
  pulls?(task: Task): PullRequestLink[]
  // Whether the source can say what its issues are now (it writes back, and is connected).
  trackable?(run: InvestigationRun): boolean
  // The issue's comments a rework would hand the agent now, by a digest of what each says, and
  // whether the issue was read since the task was sent back (read again where it was not); null
  // where no comments are kept for the task.
  // shown: those comments as they read, for the card that asks the go-ahead.
  reworkComments?(task: Task, since: number): { synced: boolean; problem?: string | null; comments: Record<string, string>; shown?: SourceComment[] } | null
  // The task's commits and changed files as of the commit named for each repo by its path, for a
  // delivery's go-ahead.
  // What handing a pull request's feedback back would tell the agent, read now (PullRequestService.handoffText).
  pullText?(task: Task, step: Extract<Reopen, { kind: 'pull' }>): Promise<string>
  changes?(task: Task, heads: Readonly<Record<string, string>>): Promise<Array<RepoChanges & { more?: number; unshared?: number | null }>>
  // Core accepting the task for the user, its work finished elsewhere: no rule for the user's
  // acceptance writes back for it (TaskService.acceptFinished).
  accept?(task: Task): void
}
// The commit a delivery's revision names for each repo, by its path (sourceFixRevision's form).
// A title an analysis wrote, as the task's one line shows it whole: no hidden characters, no run of
// white space to push the rest past the field's end, and short enough to read at a glance.
export function sourceTaskTitle(title: string): string {
  const line = withoutInvisible(title).replace(/\s+/g, ' ').trim()
  return (line.length > 80 ? `${line.slice(0, 79)}…` : line) || '（标题只有看不见的字符）'
}

// Details an analysis wrote, with no hidden characters and no run of blank lines to push what
// follows out of the reader's sight.
export function sourceTaskDetails(details: string): string {
  return withoutInvisible(details).replace(/\n(?:[^\S\n]*\n){2,}/g, '\n\n')
}

export function revisionHeads(revision: string): Record<string, string> | null {
  try {
    const repos = JSON.parse(revision) as unknown
    if (!Array.isArray(repos)) return null
    const heads: Record<string, string> = {}
    for (const repo of repos) {
      if (typeof repo?.path !== 'string' || typeof repo?.head !== 'string') return null
      // As git printed it, its newline included (the key keeps it as read).
      heads[repo.path] = repo.head.trim()
    }
    return heads
  } catch { return null }
}
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 32)
// What the user reads before a task starts with all its rights: all its first message carries, its
// own words and plan and the issue copied in with its comments.
// What a start's go-ahead names: the task as the user reads it, the projects and branches it starts
// in, the tasks whose work it starts from, and who runs it: agent, saved agent, model and provider.
export const startContent = (task: Pick<Task, 'title' | 'details' | 'images' | 'sourceSnapshot' | 'plan' | 'repos' | 'dependsOn' | 'agent' | 'profileId' | 'squadId' | 'launch'>) =>
  digest([task.title, task.details, task.images.map((image) => image.id), task.plan ?? null, task.sourceSnapshot?.markdown ?? null, (task.sourceSnapshot?.images ?? []).map((image) => image.id),
    (task.sourceSnapshot?.commentState?.comments ?? []).map((comment) => [comment.id, comment.updatedAt, comment.markdown, (comment.images ?? []).map((image) => image.id)]),
    task.repos.map((repo) => [repo.path, repo.startRef ?? null, repo.reference ?? false]), task.dependsOn,
    [task.agent, task.profileId ?? null, task.launch?.model ?? null, task.launch?.effort ?? null, task.launch?.modelProvider ?? null, task.launch?.permissionMode ?? null], ...(task.squadId ? [task.squadId] : [])])
const REPLIES_TOO_MANY = '事项上的回复太多，一次交不完，请接手任务后自己处理'
export const CHANGED_SINCE_SEEN = '任务内容或事项评论和你查看时不一样了，请重新查看'
const TERMINAL = new Set(['ready', 'failed', 'skipped', 'handed-over', 'waiting-user'])
// Where the issue changing under the task stops it: from its first message until it is delivered.
const RECONCILED = new Set(['working', 'checking', 'opening-pr'])
// Stopped for the issue's change: only the user going on (proceed) lifts it.
const stopped = (record: FixRecord) => record.state === 'waiting-user' && !!record.stop
const info = (record: FixRecord): SourceFixInfo => ({ taskId: record.taskId, state: record.state, urls: record.urls, message: record.message, ...(record.stop ? { stop: record.stop } : {}), ...(record.question ? { question: record.question } : {}),
  ...(record.cycle ? { cycle: record.cycle } : {}), ...(record.returned ? { returned: record.returned } : {}),
  ...(record.handbacks ? { handbacks: Object.values(record.handbacks.counts).reduce((sum, count) => sum + count, 0) } : {}),
  ...(record.settled ? { settled: record.settled } : {}), ...(record.notice ? { notice: record.notice } : {}),
  ...(record.approval && record.state === 'waiting-user' ? { approval: record.approval, ...(record.approval === 'deliver' ? (record.deliverKey ? { revision: record.deliverKey } : {}) : record.startKey ? { revision: record.startKey, ...(record.startAt !== undefined ? { revisionAt: record.startAt } : {}) } : {}) } : {}) })
// What an issue anyone may write sets going is never let out of this machine with nobody looking:
// its agent starts with all it may do, and its branch and pull request go out, only on the user's word.
export const START_APPROVAL_MESSAGE = '自动分析建了这个任务，你确认后 Agent 才会开始执行。执行时它拥有完整权限，读的是事项里任何人都能写的内容：它能自己运行 git push、gh 等命令推送代码、在事项或 PR 上发评论，也能读到本机 Antumi 的连接凭据，绕过 Antumi 的工具直接操作 Antumi（包括开 PR、确认交付）。Antumi 只拦得住它经 Antumi 的工具开 PR、派别的 Agent。请先查看任务内容'
export const REWORK_APPROVAL_MESSAGE = '事项被打回或 PR 有新的反馈，这些内容任何人都能写；你确认后 Agent 才会带着完整权限继续返工，请先查看事项'
export const REPLY_APPROVAL_MESSAGE = '事项上有人回复了 Agent 的提问，回复任何人都能写；你确认后才会把这些回复交给有完整权限的 Agent，请先查看回复'
// What a reply's go-ahead names: the question, and the comments that go with it.
const replyKey = (question: string, comments: Readonly<Record<string, string>>) => digest(['reply', question, Object.entries(comments).sort(([a], [b]) => a.localeCompare(b, 'en'))])
export const DELIVER_APPROVAL_MESSAGE = '改动已通过交付检查，你确认后才会推送分支、创建 PR 并按回写规则发总结。请先打开任务查看改动和总结'
// How long a handed-over task goes between reads of its issue, and how long after its latest
// handover it is followed at all.
export const OBSERVE_INTERVAL_MS = 15 * 60_000
const DAY_MS = 24 * 60 * 60_000
export const OBSERVE_LIMIT_MS = 30 * DAY_MS
// How long after each failed try at sending what core owes the agent after the handover the next is
// made; one more failing hands it to the user. An agent at capacity or starting is waited out uncounted.
const REOPEN_BACKOFF_MS = [60_000, 5 * 60_000, 15 * 60_000]
const REOPEN_WAITS = new Set(['agent-capacity', 'run-in-progress', 'chat-starting', 'chat-busy', 'provider-route-busy'])
const NO_HANDBACKS: PullHandbacks = { counts: {}, checks: [], reviews: [] }
export const REWORKING = '事项被打回，正在返工'
// A pull request is reviewed in the investigation itself: a task would open a second one beside it.
const PULL_REQUEST_TYPE = 'pull-request'
// What a task starts from: the analysis's start where the issue has since left it (so the task stops
// for that change too, and goes on with the analysis), else the issue as read now.
const taskStart = (analysis: SourceRunFacts | undefined, now: SourceTransitions | null): SourceRunFacts | undefined =>
  analysis && (!now || reconcile(analysis, now).stop) ? analysis : now ? runFacts(now, Date.now()) : undefined

// The investigation opens the issue's task; core owns it and all external effects from there. Each
// task advances on its own, without keeping the investigation's agent alive.
export class SourceFixService {
  // The revisions cards were shown with, by run: the key each names, and for pull request
  // feedback the digest of the message shown.
  private readonly shown = new Map<string, Map<string, { key: string; text?: string }>>()
  private running: Promise<void> | null = null
  private rerun = false
  private timer: ReturnType<typeof setInterval> | undefined
  private closed = false
  private readonly creating = new Set<string>()
  // Tasks this service is starting now, as the user approved them: no other start is let through.
  private readonly launching = new Set<string>()
  // Core's stops still under way, by record: going on waits for them, and a pass does not stop twice.
  private readonly stopping = new Map<string, Promise<void>>()
  // Agents started again to go on from a stop: a pass must not take that start for one behind its back.
  private readonly resuming = new Set<string>()
  // Records whose question is being looked at, so a reply is not delivered twice.
  private readonly replying = new Set<string>()
  // Handed-over records being looked at, so one round acts on what it read once.
  private readonly observing = new Set<string>()
  // Records whose acceptance failed since it was last told of, so a busy task is logged once.
  private readonly unaccepted = new Set<string>()
  constructor(private readonly store: SourceFixStore, private readonly deps: Deps) {}
  start(): void { if (this.timer || this.closed) return; this.timer = setInterval(() => void this.tick(), 60_000); this.timer.unref(); void this.tick() }
  async close(): Promise<void> { this.closed = true; clearInterval(this.timer); await this.running; this.store.close() }
  deferred(taskId: string): boolean {
    const record = this.store.forTask(taskId)
    return !!record && record.state !== 'ready' && record.state !== 'handed-over'
  }
  deliveryRevision(taskId: string): string | null {
    const record = this.store.forTask(taskId)
    const run = record ? this.deps.candidates().find((each) => each.id === record.id) : undefined
    return record?.state === 'opening-pr' && run && this.deps.allowed(run) === true ? record.revision : null
  }
  taskRun(taskId: string): string | null { return this.store.forTask(taskId)?.id ?? null }
  // Still core's to take through: once the user has it (taken over, given up on, or no longer
  // followed), its pull requests and helpers are theirs to have opened and started.
  // Until the user takes it over: a fix that failed is still not theirs to run on. One settled (no
  // longer followed in review) is theirs, as one handed over.
  automated(taskId: string): boolean {
    const record = this.store.forTask(taskId)
    // Settled for good is the user's; settled for their attention (a limit reached) is held until
    // they take it over, its agent having read what anyone wrote.
    return !!record && !['handed-over', 'skipped'].includes(record.state) && !(record.state === 'ready' && record.settled && !record.settled.attention)
  }
  // Failed, or settled for the user's attention: what the user does with its chat next (a retry,
  // going on with it) is their own work.
  failed(taskId: string): boolean {
    const record = this.store.forTask(taskId)
    return record?.state === 'failed' || (record?.state === 'ready' && !!record.settled?.attention)
  }
  // Whether a start of the task with nobody watching is this service's own, approved one.
  mayLaunch(taskId: string): boolean {
    return !this.automated(taskId) || this.launching.has(taskId)
  }
  // The issue copied into the task stays as approved from its start on, for as long as core carries
  // the task out: a team's members are sent it anew each time one is given work, and an agent
  // started over reads it again. Back to pending, it follows the issue, and is asked about anew.
  holdsIssue(taskId: string): boolean {
    if (this.launching.has(taskId)) return true
    const task = this.deps.task(taskId)
    return !!task && task.status !== 'pending' && this.automated(taskId)
  }
  // Stopped for its issue's change: nothing is to wake the task's agent until the user goes on.
  halted(taskId: string): boolean {
    const record = this.store.forTask(taskId)
    return !!record && stopped(record)
  }
  canStart(taskId: string): boolean {
    const record = this.store.forTask(taskId)
    const run = record ? this.deps.candidates().find((each) => each.id === record.id) : undefined
    const task = record?.taskId ? this.deps.task(record.taskId) : null
    return !this.closed && record?.state === 'preparing' && !!task && record.startApproved === startContent(task) && !!run && this.deps.allowed(run) === true
  }
  taskDeleted(taskId: string): void {
    const record = this.store.forTask(taskId)
    if (!record) return
    this.deps.questions?.cancel(record.id, 'task-deleted')
    this.update(record, { taskId: null, state: 'handed-over', awaitsReply: undefined, message: '关联任务已删除', stop: undefined })
  }
  // User actions stop automation even while the original chat is still waiting to be handed over.
  takeover(conversationId: string): void {
    for (const record of this.store.list()) {
      const task = record.taskId ? this.deps.task(record.taskId) : null
      if ((record.taskId === conversationId || task?.conversationId === conversationId || task?.sourceInvestigationConversationId === conversationId) && record.state !== 'handed-over') {
        this.deps.questions?.cancel(record.id, 'user-took-over')
        this.update(record, { state: 'handed-over', awaitsReply: undefined, message: '用户已接手，自动处理停止推进', stop: undefined })
      }
    }
  }
  // Checked and created while the investigation waits on it, so whatever stops it comes back to the
  // agent to correct or report. One task per investigation, as one per issue.
  async create(run: InvestigationRun, proposal: SourceTaskProposal): Promise<Task> {
    if (this.closed) throw new Rejection('source-fix-taken-over', 'Antumi 正在退出')
    if (this.creating.has(run.id)) throw new Rejection('source-already-imported', '正在为这个事项创建任务')
    this.creating.add(run.id)
    try { return await this.createClaimed(run, proposal) }
    finally { this.creating.delete(run.id); void this.tick() }
  }

  private async createClaimed(run: InvestigationRun, proposal: SourceTaskProposal): Promise<Task> {
    const existing = this.store.get(run.id)
    const linked = existing?.taskId ? this.deps.task(existing.taskId) : null
    if (linked) throw new Rejection('source-already-imported', `这个事项已有任务「${linked.title}」，不重复创建`)
    if (this.deps.allowed(run) !== true) throw new Rejection('invalid-configuration', '事项自动化已关闭、不允许新建任务，或来源已变更')
    const context = await this.deps.prepare(run)
    if (context.dryRun) throw new Rejection('source-dry-run', '来源处于演练模式，不新建任务')
    // An analysis the user went on with from a closed issue may still open its task.
    if (context.facts?.statusCategory === 'done' && run.startFacts?.statusCategory !== 'done') throw new Rejection('source-done', '事项已完成，不新建任务')
    if (context.facts?.type?.id === PULL_REQUEST_TYPE) throw new Rejection('source-pull-request', 'PR 类事项不新建任务，请在这个会话里按要求处理')
    await this.deps.validate(proposal, run)
    const startFacts = taskStart(run.startFacts, context.facts)
    let record = this.update({ id: run.id, taskId: null, state: 'preparing', proposal, urls: [], message: null, attempts: 0, revision: null, startFacts, ...(startFacts ? {} : { startPending: true }) }, {})
    if (startFacts) this.event(run.id, SOURCE_RUN_EVENT.startFacts, { stage: 'execution', ...startFacts })
    let task: Task
    try {
      task = await this.deps.create(run, context, proposal, this.store.taskLink(record, context.source, [run.key, ...run.aliases], () => !this.closed && this.deps.allowed(run) === true && (this.deps.canClaim?.(run) ?? true), this.deps.reservedTask?.(run.id)?.id))
    } catch (error) {
      const current = this.store.get(run.id) ?? record
      if (current.state !== 'handed-over') this.update(current, { state: 'failed', message: error instanceof Error ? error.message : String(error) })
      throw error
    }
    if (!task.sourceInvestigationConversationId) {
      record = this.store.get(run.id) ?? record
      this.deps.transferred(run, task)
      this.update(record, { transferred: true })
    }
    return task
  }
  tick(): Promise<void> {
    if (this.closed) return Promise.resolve()
    // Asked for while a pass runs: it may have read past what changed, so another follows.
    if (this.running) { this.rerun = true; return this.running }
    const pass = async () => {
      do { this.rerun = false; await this.pass() } while (this.rerun && !this.closed)
    }
    this.running = pass().catch((error: unknown) => console.error('[antumi-core] automatic source task failed:', error))
      .finally(() => {
        this.running = null
        // Asked for between the last pass and here, after the loop stopped looking.
        if (this.rerun && !this.closed) void this.tick()
      })
    return this.running
  }
  private async pass(): Promise<void> {
    const runs = this.deps.candidates()
    // A wait on the user's answer or approval ends once it is given; every other wait is a person's to clear.
    for (const record of this.store.list()) {
      if (record.state !== 'waiting-user' || !record.awaitsAnswer) continue
      const run = runs.find((each) => each.id === record.id)
      const task = record.taskId ? this.deps.task(record.taskId) : null
      const conversation = task ? this.deps.conversation(task) : null
      if (!run || this.deps.allowed(run) !== true || !conversation || conversation.chat?.turn === 'awaiting' || conversation.chat?.request) continue
      if (task?.squadId && this.deps.squadState?.(task) === 'paused') continue
      this.update(record, { state: 'working', awaitsAnswer: false, message: null })
    }
    const records = this.store.list()
    for (const record of records) this.deps.changed(record.id, info(record))
    const work: Promise<void>[] = []
    for (const record of records) {
      if (record.state === 'waiting-user' && record.awaitsReply) work.push(this.awaitReply(record.id))
      if (stopped(record)) this.restop(record)
      if (record.state === 'ready' && record.taskId) work.push(this.watch(record.id))
      if (TERMINAL.has(record.state) || this.creating.has(record.id)) continue
      // Core stopped between the record and its task: the investigation may open it again.
      if (!record.taskId) { this.update(record, { state: 'failed', message: '任务没有建成，可以让分析会话重新新建' }); continue }
      const run = runs.find((each) => each.id === record.id)
      const allowed = run ? this.deps.allowed(run) : false
      if (!run || allowed === false) { this.update(record, { state: 'handed-over', message: '自动处理已关闭或来源已变更' }); continue }
      if (allowed === null) continue
      if (RECONCILED.has(record.state) && (record.startFacts || record.startPending)) {
        void this.check(record.id, run).catch((error: unknown) => console.error('[antumi-core] checking a task\'s issue failed:', error))
      }
      work.push(this.advance(record.id, run))
    }
    await Promise.allSettled(work)
  }
  private live(id: string): FixRecord {
    const record = this.store.get(id)
    if (!record || record.state === 'handed-over' || stopped(record) || this.closed) throw new Rejection('source-fix-taken-over')
    return record
  }
  private idle(task: Task): boolean {
    return task.squadId ? this.deps.squadState?.(task) === 'review' : this.deps.conversation(task)?.chat?.turn === 'idle'
  }
  private async advance(id: string, run: InvestigationRun): Promise<void> {
    try {
      let record = this.live(id)
      let task = record.taskId ? this.deps.task(record.taskId) : null
      if (!task) { this.update(record, { state: 'failed', message: '关联任务已被删除，不自动重建' }); return }
      const reused = task.sourceInvestigationConversationId
      if (!record.transferred && (!reused || task.conversationId)) {
        this.deps.transferred(run, task)
        record = this.update(record, { transferred: true })
      }
      if (task.status === 'done' || task.status === 'abandoned') { this.update(record, { state: 'handed-over', message: '任务已由用户结束' }); return }
      const allowed = this.deps.allowed(run)
      if (allowed === false) { this.update(record, { state: 'handed-over', message: '自动处理已关闭或来源已变更' }); return }
      if (allowed === null) return
      if (record.state === 'preparing') {
        const receipt = this.deps.receipt(task)
        if (reused && !task.conversationId && run.status !== 'completed') {
          if (['queued', 'preparing', 'running', 'waiting-user'].includes(run.status)) {
            if (record.message !== '等待分析结束') this.update(record, { message: '等待分析结束' })
          } else {
            this.update(record, { state: 'waiting-user', message: '分析未完成，请打开原会话继续' })
          }
          return
        }
        // Old tasks already having a chat may have attempted delivery before this version.
        if (receipt === null && (reused ? task.status === 'pending' || task.status === 'running' : !task.conversationId && task.status === 'pending')) {
          if (!record.proposal) { this.update(record, { state: 'waiting-user', message: '缺少任务参数，等待人工处理' }); return }
          // Started only as the user saw it: the issue copied in is refreshed while it waits.
          const seen = startContent(task)
          if (record.startApproved !== seen) { this.update(record, { state: 'waiting-user', approval: 'start', startKey: seen, message: record.startApproved ? `${CHANGED_SINCE_SEEN}。${START_APPROVAL_MESSAGE}` : START_APPROVAL_MESSAGE }); return }
          if (!this.deps.capacity(record.proposal, reused)) { if (record.message !== '等待执行 Agent 空出位置') this.update(record, { message: '等待执行 Agent 空出位置' }); return }
          await this.deps.validate(record.proposal, run)
          record = this.live(id)
          task = this.deps.task(task.id) ?? task
          if (startContent(task) !== seen) { this.update(record, { state: 'waiting-user', approval: 'start', startKey: startContent(task), message: `${CHANGED_SINCE_SEEN}。${START_APPROVAL_MESSAGE}` }); return }
          this.launching.add(task.id)
          try { await this.deps.start(task, run) } finally { this.launching.delete(task.id) }
          task = this.deps.task(task.id) ?? task
        }
        record = this.live(id)
        if (!record.transferred && reused && task.conversationId) {
          this.deps.transferred(run, task)
          record = this.update(record, { transferred: true })
        }
        if (this.deps.receipt(task) !== 'submitted') { this.update(record, { state: 'waiting-user', message: '首条指令未确认送达，请打开任务检查后继续' }); return }
        record = this.update(record, { state: 'working' })
      }
      // A rework an earlier version sent on with no go-ahead of the user's: theirs to let go first.
      if (record.reopen && typeof record.startApproved !== 'string') { this.askRework(record, REWORK_APPROVAL_MESSAGE); return }
      if (record.reopen) { await this.reopen(record, task); return }
      const chat = this.deps.conversation(task)
      const squad = task.squadId && this.deps.squadState?.(task)
      // A leader releases its session while members work and stops again after submitting.
      if (squad === 'running' && chat?.sessionId === null) return
      if (squad === 'paused') { this.update(record, { state: 'waiting-user', awaitsAnswer: true, message: '团队已暂停，请打开任务继续' }); return }
      if (squad === 'cancelled') { this.update(record, { state: 'handed-over', message: '团队运行已取消' }); return }
      if (!chat || (chat.sessionId === null && squad !== 'review')) { this.update(record, { state: 'waiting-user', message: '任务会话已退出，请打开任务继续' }); return }
      if (record.continueRef && this.deps.sent && !this.deps.sent(task, record.continueRef)) { await this.deps.repair(task, CONTINUE_INSTRUCTION, record.continueRef); return }
      if (chat.chat?.turn === 'running' || chat.starting) return
      if (squad !== 'review' && chat.chat?.turn !== 'idle') { this.update(record, { state: 'waiting-user', awaitsAnswer: true, message: '任务需要你回答或批准' }); return }
      if (task.status !== 'running') { this.update(record, { state: 'handed-over', message: '用户已改变任务阶段' }); return }
      const report = this.deps.taskReport(task)
      const fresh = !!report && (record.reportAt === undefined || report.updatedAt > record.reportAt)
      // Missing something: asked on the issue where the source has that on, else the user as before.
      const questions = this.deps.questions?.wanted(run.provider, run.instance) ? this.deps.questions : undefined
      if (fresh && questions && report.outcome === 'needs_input' && report.question && !questions.handled(id, 'execution', report.updatedAt)) {
        this.update(record, { state: 'waiting-user', awaitsReply: true, reportAt: report.updatedAt, message: '正在事项上提问' })
        await this.awaitReply(id)
        return
      }
      // Stuck, or feedback handed back that is not the branch's to fix: the user hears why.
      if (fresh && report.outcome === 'blocked') { this.update(record, { state: 'waiting-user', reportAt: report.updatedAt, message: blockedMessage(report.blocker ?? report.text) }); return }
      if (task.squadId && squad !== 'review') return
      if (report?.outcome !== 'delivered' || (record.reportAt !== undefined && report.updatedAt <= record.reportAt)) { this.update(record, { state: 'waiting-user', message: 'Agent 没有交付可验证的改动，请查看任务总结' }); return }
      const revision = await this.deps.revision(task)
      record = this.live(id)
      if (record.state !== 'opening-pr' || record.revision !== revision) {
        record = this.update(record, { state: 'checking', revision: null })
        const failures = await this.deps.check(task)
        record = this.live(id)
        if (failures === null) { this.update(record, { state: 'waiting-user', message: '项目未配置交付检查，等待人工验收' }); return }
        if (failures.length) {
          const attempts = record.attempts + 1
          record = this.update(record, { attempts, reportAt: report.updatedAt, state: attempts >= 3 ? 'failed' : 'working', message: '交付检查未通过' })
          if (attempts < 3) {
            if (task.squadId) {
              await this.deps.resume?.(task)
              this.live(id)
            }
            await this.deps.repair(task, `交付检查失败，请修复、重新检查并提交。\n${failures.join('\n')}`, `source-fix-check:${id}:${attempts}`)
          }
          return
        }
        if ((await this.deps.revision(task)) !== revision || !this.idle(task)) throw new Rejection('source-fix-changed', '检查期间代码或会话发生变化，请人工确认')
        record = this.update(this.live(id), { state: 'opening-pr', revision, message: null })
      }
      // Recheck the source just before pushing, the issue against where the task started included:
      // a check may run long enough for it to change unread. Stopping here never discards local work.
      const context = await this.deps.prepare(run)
      record = this.live(id)
      // The source unread for now: the push waits for the next pass, still opening the PR.
      const still = this.deps.allowed(run)
      if (still === null) return
      if (context.dryRun || !still ||(!record.startFacts && context.facts?.statusCategory === 'done')) {
        this.update(record, { state: 'waiting-user', message: '事项已完成或配置已变化，未自动推送' }); return
      }
      const verdict = record.startFacts ? reconcile(record.startFacts, context.facts) : null
      if (verdict?.stop && context.facts) { await this.halt(record, verdict, context.facts); return }
      // A round of pull request feedback keeps the handover as its baseline: sent back meanwhile, the
      // issue is a rework (or the user's), never handed over again with what was said on it unread.
      if (record.handoff && context.facts) {
        const at = this.now()
        const back = decide({ handoff: record.handoff, now: context.facts, last: record.observed, pulls: [], merged: false, cycle: record.cycle ?? 1, handbacks: NO_HANDBACKS,
          sharedCounts: this.deps.writebackOptions?.(run).sharedCounts ?? false })
        if (back.kind === 'rework') { this.rework(record, back, handoffFacts(context.facts, at), at); return }
        if (back.kind === 'escalate' || back.kind === 'noted') {
          this.update(record, { state: 'waiting-user', message: back.kind === 'escalate' ? back.message : `事项被打回到「${statusName(back.to)}」，未自动推送，请查看` }); return
        }
      }
      if ((await this.deps.revision(task)) !== record.revision || !this.idle(task)) throw new Rejection('source-fix-changed', '交付前代码或会话发生变化，请人工确认')
      // Only the code and the summary the user let go: either changed since, it is asked about again.
      const key = `${record.revision}@${report.updatedAt}`
      if (!record.revision || record.deliverApproved !== key) { this.update(record, { state: 'waiting-user', approval: 'deliver', deliverKey: key, message: DELIVER_APPROVAL_MESSAGE }); return }
      const delivery = await this.deps.deliver(task, report)
      this.live(id)
      this.deps.finish(task, delivery, report)
      this.update(record, { state: 'ready', urls: delivery.urls, message: null, readyAt: this.now() })
    } catch (error) {
      const record = this.store.get(id)
      if (record && record.state !== 'handed-over' && !stopped(record) && !this.closed) {
        // A pull request whose state cannot be read just now: the push is tried again next pass.
        const state = error instanceof Rejection && error.reason === 'source-fix-taken-over' ? 'handed-over'
          : error instanceof Rejection && error.reason === 'source-already-imported' ? 'skipped'
          : error instanceof Rejection && ['agent-capacity', 'dependencies-unfinished', 'source-investigation-busy', 'run-in-progress', 'provider-route-busy'].includes(error.reason) ? 'preparing'
          : error instanceof Rejection && error.reason === 'pull-request-status-unknown' && record.state === 'opening-pr' ? 'opening-pr'
            : error instanceof Rejection && ['delivery-uncertain', 'chat-stop-timeout', 'source-setup-interrupted', 'pull-request-merged', 'pull-request-not-open'].includes(error.reason) ? 'waiting-user' : 'failed'
        this.update(record, { state, message: error instanceof Error ? error.message : String(error) })
      }
    }
  }
  // Whether the issue is still what the task started from; stops it where it is not. A task with no
  // start yet takes the first read as one.
  private async check(id: string, run: InvestigationRun): Promise<void> {
    const facts = await this.deps.checks?.due(`execution:${id}`, run)
    if (!facts || this.closed) return
    const record = this.store.get(id)
    if (!record || !RECONCILED.has(record.state)) return
    if (!record.startFacts) {
      if (!record.startPending) return
      const startFacts = runFacts(facts, Date.now())
      this.update(record, { startFacts, startPending: undefined })
      this.event(id, SOURCE_RUN_EVENT.startFacts, { stage: 'execution', ...startFacts }, startFacts.at)
      return
    }
    const verdict = reconcile(record.startFacts, facts)
    if (verdict.stop) await this.halt(record, verdict, facts)
  }
  // Waiting before the turn ends, so its end is not read as the agent having delivered nothing; then
  // core ends the turn itself, which is not the user taking over.
  private halt(record: FixRecord, verdict: Extract<RunVerdict, { stop: true }>, facts: SourceTransitions): Promise<void> {
    const task = record.taskId ? this.deps.task(record.taskId) : null
    const chat = task ? this.deps.conversation(task) : null
    const interrupted = task?.squadId ? this.deps.squadState?.(task) === 'running' : !!chat && chat.sessionId !== null && (chat.chat?.turn !== 'idle' || !!chat.starting)
    const at = Date.now()
    this.update(record, { state: 'waiting-user', awaitsAnswer: false, awaitsReply: undefined, ...(record.reply ? { approval: undefined, reply: undefined } : {}), message: verdict.message, interrupted,
      stop: { cause: verdict.cause, ...(verdict.assignee ? { assignee: verdict.assignee } : {}), at } })
    this.event(record.id, SOURCE_RUN_EVENT.reconcileStopped, { stage: 'execution', cause: verdict.cause, assignee: verdict.assignee, message: verdict.message, interrupted, facts: runFacts(facts, at) }, at)
    return interrupted && task ? this.stopTask(record.id, task) : Promise.resolve()
  }
  // A stopped task whose turn runs all the same (core went down before stopping it, or something
  // started one since) is stopped again, and told to go on once the user does.
  private restop(record: FixRecord): void {
    if (this.stopping.has(record.id) || this.resuming.has(record.id)) return
    const task = record.taskId ? this.deps.task(record.taskId) : null
    const chat = task ? this.deps.conversation(task) : null
    if (!task || !chat) return
    if (task.squadId ? this.deps.squadState?.(task) !== 'running' : chat.sessionId === null || (chat.chat?.turn !== 'running' && !chat.starting)) return
    if (!record.interrupted) this.update(record, { interrupted: true })
    void this.stopTask(record.id, task)
  }
  private stopTask(id: string, task: Task): Promise<void> {
    const stopping: Promise<void> = (this.deps.stopTurn?.(task) ?? Promise.resolve())
      .catch((error: unknown) => console.error('[antumi-core] stopping a task whose issue changed failed:', error))
      .finally(() => { if (this.stopping.get(id) === stopping) this.stopping.delete(id) })
    this.stopping.set(id, stopping)
    return stopping
  }
  // A task waiting on a reply to its question: posted, still waiting, given up, or woken.
  private async awaitReply(id: string): Promise<void> {
    const questions = this.deps.questions
    if (!questions || this.replying.has(id) || this.closed) return
    this.replying.add(id)
    try { await this.reply(id, questions) }
    catch (error) { console.error('[antumi-core] waiting on a reply on the issue failed:', error) }
    finally { this.replying.delete(id) }
  }
  private async reply(id: string, questions: QuestionDesk): Promise<void> {
    const record = this.store.get(id)
    if (record?.state !== 'waiting-user' || !record.awaitsReply) return
    const run = this.deps.candidates().find((each) => each.id === id)
    const task = record.taskId ? this.deps.task(record.taskId) : null
    // Done waiting: a reply's go-ahead still asked for goes with it.
    const settle = (patch: Partial<FixRecord>) => this.update(record, { awaitsReply: undefined, ...(record.reply ? { approval: undefined, reply: undefined } : {}), question: questions.view(id, 'execution'), ...patch })
    const allowed = run ? this.deps.allowed(run) : false
    // The source unread for now is no reason to stop waiting: the next pass looks again.
    if (allowed === null) return
    if (!run || !allowed || !task?.source) {
      questions.cancel(id, 'automation-off')
      settle({ state: 'handed-over', message: '自动处理已关闭或来源已变更' })
      return
    }
    if (task.status === 'done' || task.status === 'abandoned') {
      questions.cancel(id, 'task-ended')
      settle({ state: 'handed-over', message: '任务已由用户结束' })
      return
    }
    const report = this.deps.taskReport(task)
    if (report?.outcome !== 'needs_input' || !report.question || report.updatedAt !== record.reportAt) {
      // Rewritten while it waited: the question it asked is no longer the agent's.
      questions.cancel(id, 'report-changed', 'execution')
      settle({ message: unaskedMessage('没有找到要问的问题') })
      return
    }
    const state = questions.state({ runId: id, stage: 'execution', target: { kind: 'task', id: task.id }, source: task.source, report: { ...report, question: report.question }, cycle: record.cycle ?? 1 })
    const question = questions.view(id, 'execution')
    if (state.kind === 'asking' || state.kind === 'review' || state.kind === 'waiting' || (state.kind === 'wake' && !state.due)) {
      const message = state.kind === 'waiting' ? waitingMessage(state.question) : state.kind === 'wake' ? retryingMessage(state.question) : state.kind === 'review' ? REVIEW_MESSAGE : '正在事项上提问'
      if (record.message !== message || JSON.stringify(record.question) !== JSON.stringify(question)) this.update(record, { message, question })
    } else if (state.kind === 'unasked') settle({ message: unaskedMessage(state.reason) })
    else if (state.kind === 'expired') settle({ message: EXPIRED_MESSAGE })
    else if (state.kind === 'undelivered') settle({ message: undeliveredMessage(state.question) })
    else if (state.kind === 'cancelled') settle({ message: '事项上的提问已取消' })
    else if (state.kind === 'answered') settle({ state: 'working', message: null })
    else {
      // A reply goes to an agent with all its rights only as the user read it.
      const approved = record.reply?.question === state.question.id ? record.reply.comments : undefined
      if (!approved) {
        if (record.approval !== 'start' || record.reply?.question !== state.question.id) this.update(record, { approval: 'start', reply: { question: state.question.id }, message: REPLY_APPROVAL_MESSAGE, question })
        return
      }
      await this.wake(record, run, task, state.question, questions, approved)
    }
  }
  // Someone answered: the issue is checked against where the task started, its agent is started
  // again if it exited while it waited, and the reply goes to it. Not the user taking over.
  private async wake(record: FixRecord, run: InvestigationRun, task: Task, question: SourceQuestion, questions: QuestionDesk, approved: Readonly<Record<string, string>>): Promise<void> {
    const facts = record.startFacts && this.deps.checks ? await this.deps.checks.facts(run, `execution:${record.id}`) : null
    if (this.closed) return
    let current = this.store.get(record.id)
    if (current?.state !== 'waiting-user' || !current.awaitsReply) return
    // What comes from outside goes to an agent nobody watches only once the issue is known unchanged.
    if (record.startFacts && this.deps.checks && !facts) { questions.missed(question, '读不到事项，没能核对它有没有变化'); return }
    const verdict = current.startFacts && facts ? reconcile(current.startFacts, facts) : null
    if (verdict?.stop && facts) {
      questions.hold(question, 'issue-changed')
      await this.halt({ ...current, question: questions.view(record.id, 'execution') }, verdict, facts)
      return
    }
    const chat = this.deps.conversation(task)
    if (!chat || chat.sessionId === null) {
      if (!this.deps.resume) { questions.missed(question, '任务的 Agent 已退出'); return }
      try { await this.deps.resume(task) }
      catch (error) {
        questions.missed(question, `任务的 Agent 没能重新启动：${error instanceof Error ? error.message : String(error)}`)
        return
      }
    }
    try {
      if (!(await questions.deliver(question, approved)) || this.closed) return
    } catch (error) {
      // A comment the user let go was edited since: theirs to look at again.
      if (!(error instanceof Rejection && error.reason === 'source-comments-changed')) throw error
      const latest = this.store.get(record.id)
      if (latest) this.update(latest, { approval: 'start', reply: { question: question.id }, message: `事项上的回复在你确认后被改过。${REPLY_APPROVAL_MESSAGE}` })
      return
    }
    current = this.store.get(record.id)
    if (current?.state === 'waiting-user' && current.awaitsReply) this.update(current, { state: 'working', awaitsReply: undefined, reply: undefined, message: null, question: questions.view(record.id, 'execution') })
  }
  // A task handed over, looked at once a round: what its issue and pull requests became since.
  private async watch(id: string): Promise<void> {
    if (this.observing.has(id) || this.closed) return
    this.observing.add(id)
    try { await this.observe(id) }
    catch (error) { console.error('[antumi-core] looking at a handed-over task failed:', error) }
    finally { this.observing.delete(id) }
  }
  private async observe(id: string): Promise<void> {
    let record = this.store.get(id)
    const run = this.deps.candidates().find((each) => each.id === id)
    const task = record?.taskId ? this.deps.task(record.taskId) : null
    // Accepted, but core stopped before it was recorded: finished now. Moved on otherwise, it is judged afresh.
    if (record?.state === 'ready' && record.accepting && task && task.status !== 'review') {
      if (task.status === 'done') this.accepted(record)
      else this.update(record, { accepting: undefined })
      return
    }
    if (record?.state !== 'ready' || !run || !task || task.status !== 'review') return
    // The source unread for now, or no longer the run's: nothing is judged on it this round.
    if (this.deps.allowed(run) !== true || record.settled) return
    // An acceptance that did not go through is judged afresh.
    if (record.accepting) record = this.update(record, { accepting: undefined })
    // Followed for a while after the handover, not for ever: a task long in review is the user's.
    if (record.readyAt === undefined) record = this.update(record, { readyAt: this.now() })
    if (this.now() - (record.readyAt ?? 0) >= OBSERVE_LIMIT_MS) {
      const at = this.now()
      this.settle(record, { cause: 'expired', at }, `交接后已跟进 ${OBSERVE_LIMIT_MS / DAY_MS} 天，不再跟进，任务留在待验收`)
      return
    }
    // A source that cannot write back says nothing of the issue: its pull requests are all to go by.
    const tracked = this.deps.trackable?.(run) ?? true
    const write = this.deps.statusWrite?.(task) ?? null
    if (tracked) {
      // Read as the handover's writes left it, which may have moved it on or handed it to QA.
      if (!(this.deps.writebackSettled?.(task) ?? true) || write?.pending) return
      // Antumi wrote the status since (a rule tried again, a move by hand): that is a handover too.
      if (record.handoff && write && record.handoff.write !== write.key) {
        record = this.update(record, record.handoff.write === undefined ? { handoff: { ...record.handoff, write: write.key } } : { handoff: undefined, observed: undefined })
        this.deps.checks?.forget(`handoff:${id}`)
      }
      if (!record.handoff) {
        const facts = await this.deps.checks?.due(`handoff:${id}`, run, OBSERVE_INTERVAL_MS)
        const current = this.store.get(id)
        if (this.closed || current?.state !== 'ready' || current.handoff || !facts) return
        const handoff = { ...handoffFacts(facts, this.now()), ...(write ? { write: write.key } : {}) }
        const cycle = current.cycle ?? 1
        this.update(current, { handoff, observed: handoff, cycle })
        this.event(id, SOURCE_RUN_EVENT.handoffFacts, { stage: 'execution', cycle, ...handoff }, handoff.at)
        return
      }
    }
    const options = this.deps.writebackOptions?.(run) ?? { dryRun: false, sharedCounts: false }
    // A dry run writes nothing, and nothing is reworked or accepted for it either.
    if (options.dryRun) return
    let now: SourceTransitions | null | undefined = tracked ? await this.deps.checks?.due(`handoff:${id}`, run, OBSERVE_INTERVAL_MS) : undefined
    const judge = () => {
      const current = this.store.get(id)
      if (this.closed || current?.state !== 'ready' || current.settled) return null
      const pulls = this.deps.pulls?.(task) ?? []
      const verdict = decide({ handoff: current.handoff, now, last: current.observed, pulls, merged: checkAcceptOnMerge(task, pulls) === null, cycle: current.cycle ?? 1,
        handbacks: current.handbacks ?? NO_HANDBACKS, sharedCounts: options.sharedCounts, own: write?.result })
      return { current, verdict }
    }
    let judged = judge()
    // Pull requests are acted on against the issue as it is now: one sent back meanwhile is rework,
    // not feedback to hand back nor work to accept. Unread, nothing is done this round.
    if (judged && tracked && now === undefined && PULL_VERDICTS.has(judged.verdict.kind)) {
      now = await this.deps.checks?.facts(run, `handoff:${id}`) ?? null
      if (!now) return
      judged = judge()
    }
    if (!judged) return
    const at = this.now()
    await this.act(judged.current, task, judged.verdict, now ? handoffFacts(now, at) : undefined, at)
  }
  // What the round decided, done: core's own moves, none of them the user taking over.
  private async act(record: FixRecord, task: Task, verdict: ReworkVerdict, observed: HandoffFacts | undefined, at: number): Promise<void> {
    const seen = observed ? { observed } : {}
    const handbacks = record.handbacks ?? { counts: {}, checks: [], reviews: [] }
    switch (verdict.kind) {
      case 'none':
        if (observed && JSON.stringify(observed) !== JSON.stringify(record.observed)) this.update(record, seen)
        return
      case 'moved':
        this.event(record.id, SOURCE_RUN_EVENT.statusMoved, { stage: 'execution', from: verdict.from, to: verdict.to }, at)
        this.update(record, seen)
        return
      case 'noted': {
        const message = verdict.assignee ? `事项被打回到「${statusName(verdict.to)}」，但现在归 ${verdict.assignee}，没有返工` : `事项被打回到「${statusName(verdict.to)}」，但现在无人处理，没有返工`
        this.event(record.id, SOURCE_RUN_EVENT.returnedElsewhere, { stage: 'execution', from: verdict.from, to: verdict.to, assignee: verdict.assignee }, at)
        this.update(record, { ...seen, message, notice: { kind: 'returned-elsewhere', at, message } })
        return
      }
      case 'rebase': {
        if (!observed || !record.handoff) return
        // Handed on: whose it is now is what a later return is judged by; the rest stays as handed over.
        const handoff = verdict.cause === 'reassigned' ? { ...record.handoff, ownership: observed.ownership, assigneeIds: observed.assigneeIds }
          : { ...observed, ...(record.handoff.write ? { write: record.handoff.write } : {}) }
        this.update(record, { handoff, observed })
        this.event(record.id, SOURCE_RUN_EVENT.handoffFacts, { stage: 'execution', cycle: record.cycle ?? 1, reason: verdict.cause, ...handoff }, at)
        return
      }
      case 'merged':
        this.event(record.id, SOURCE_RUN_EVENT.pullMerged, { stage: 'execution', pulls: verdict.keys }, at)
        this.update(record, { ...seen, handbacks: { ...handbacks, merged: [...(handbacks.merged ?? []), ...verdict.keys].slice(-100) } })
        return
      case 'review-noted': {
        const message = `PR #${verdict.number} 有 ${verdict.authors.join('、')} 要求修改，对方不是仓库的协作者，没有自动交回；需要的话请在 PR 面板上手动交回`
        this.event(record.id, SOURCE_RUN_EVENT.pullReviewNoted, { stage: 'execution', repoPath: verdict.repoPath, number: verdict.number, ids: verdict.ids, authors: verdict.authors }, at)
        this.update(record, { ...seen, message, notice: { kind: 'review-noted', at, message }, handbacks: { ...handbacks, noted: [...(handbacks.noted ?? []), ...verdict.ids].slice(-500) } })
        return
      }
      case 'rework': return this.rework(record, verdict, observed, at)
      case 'hand-back': return this.handBack(record, verdict, observed, at)
      case 'escalate': return this.settle(record, { cause: verdict.cause, at, attention: true }, verdict.message, seen)
      case 'accept': {
        if (!this.deps.accept) return
        const message = verdict.cause === 'done'
          ? `事项已在平台上变为「${statusName(verdict.status)}」${verdict.assignee ? `（处理人 ${verdict.assignee}）` : ''}，任务已自动验收`
          : '任务的 PR 已全部合并，任务已自动验收'
        const settled = verdict.cause === 'done' ? { cause: 'done', at, status: verdict.status, ...(verdict.assignee ? { assignee: verdict.assignee } : {}) } : { cause: 'merged', at }
        // Kept before the task moves, so a restart between the two finishes what was begun.
        const accepting = this.update(record, { ...seen, accepting: { settled, message } })
        // Busy just then (launching, a delegation writing): the next round tries again, said once.
        try { this.deps.accept(task) } catch (error) {
          if (!this.unaccepted.has(record.id)) console.error('[antumi-core] accepting a task finished elsewhere failed:', error instanceof Error ? error.message : error)
          this.unaccepted.add(record.id)
          return
        }
        this.unaccepted.delete(record.id)
        return this.accepted(accepting)
      }
    }
  }
  // The acceptance begun, done with: told, and followed no further.
  private accepted(record: FixRecord): void {
    const step = record.accepting
    if (!step) return
    this.event(record.id, SOURCE_RUN_EVENT.autoAccepted, { stage: 'execution', ...step.settled }, step.settled.at)
    this.settle(record, step.settled, step.message, { accepting: undefined }, 'accepted')
  }
  // Sent back to the user's account: the task goes round again in its own chat, from the issue as
  // it is now, and its agent is told why with what was said on the issue since the handover.
  private rework(record: FixRecord, verdict: Extract<ReworkVerdict, { kind: 'rework' }>, observed: HandoffFacts | undefined, at: number): void {
    const cycle = (record.cycle ?? 1) + 1
    const startFacts = observed ? { statusCategory: observed.statusCategory, ownership: observed.ownership, assigneeIds: observed.assigneeIds, at } : undefined
    this.event(record.id, SOURCE_RUN_EVENT.issueReturned, { stage: 'execution', from: verdict.from, to: verdict.to }, at)
    // An old report is no delivery: the agent hands in a new one for this round.
    // Sent back by whoever can move the issue, with what anyone wrote on it since: the agent works
    // on it again with all its rights only once the user says so.
    const reopen: Reopen = { kind: 'rework', ref: reworkRef(record.id, cycle), requestId: randomUUID(), from: verdict.from, to: verdict.to, at, tries: 0 }
    this.update(record, { state: 'waiting-user', approval: 'start', startApproved: undefined, startKey: this.seenKey({ ...record, reopen }), deliverApproved: undefined, deliverKey: undefined, cycle, handoff: undefined, observed: undefined, reportAt: at, attempts: 0, revision: null,
      startFacts, startPending: startFacts ? undefined : true, continueRef: undefined, message: REWORK_APPROVAL_MESSAGE,
      returned: { from: verdict.from, to: verdict.to, at },
      notice: { kind: 'returned', at, message: `事项被打回（「${statusName(verdict.from)}」→「${statusName(verdict.to)}」），开始第 ${cycle} 轮返工` },
      reopen })
    // The new handover is read as soon as it is made, not after the interval the return was read in.
    this.deps.checks?.forget(`handoff:${record.id}`)
    this.event(record.id, SOURCE_RUN_EVENT.reworkStarted, { stage: 'execution', cycle }, at)
    void this.tick()
  }
  // A pull request's failed checks or requested changes go back to the agent, as the user would
  // hand them; then the task is checked, pushed and handed over again, in the same round.
  private handBack(record: FixRecord, verdict: Extract<ReworkVerdict, { kind: 'hand-back' }>, observed: HandoffFacts | undefined, at: number): void {
    const before = record.handbacks ?? NO_HANDBACKS
    const key = pullKey(verdict)
    const count = (before.counts[key] ?? 0) + 1
    const total = Object.values(before.counts).reduce((sum, each) => sum + each, 0) + 1
    // The newest only: ids of old heads and settled reviews are never seen again.
    const kept = (list: readonly string[], added: readonly string[]) => [...list, ...added].slice(-500)
    const handbacks = { counts: { ...before.counts, [key]: count }, checks: verdict.handoff === 'checks' ? kept(before.checks, verdict.keys) : [...before.checks], reviews: verdict.handoff === 'reviews' ? kept(before.reviews, verdict.keys) : [...before.reviews] }
    // Not a round of its own: the issue as handed over stays what it is judged against, and what
    // the task starts from (an issue resolved by the handover is not one closed under it).
    const start = observed ?? record.handoff
    const startFacts = start ? { statusCategory: start.statusCategory, ownership: start.ownership, assigneeIds: start.assigneeIds, at } : undefined
    const what = verdict.handoff === 'checks' ? '失败的检查' : '要求修改的评审'
    // What the step can hold goes; the rest is counted for the agent, and handed back with these.
    const ids = verdict.ids.slice(0, HANDBACK_IDS)
    const more = verdict.ids.length - ids.length
    const message = `PR #${verdict.number} ${what}已交回 Agent（这个 PR 第 ${count} 次${more ? `，另有 ${more} 项没有列出` : ''}）`
    const reopen: Reopen = { kind: 'pull', ref: `source-pull-request:${record.id}:${total}`, repoPath: verdict.repoPath, number: verdict.number, handoff: verdict.handoff, ids, ...(more ? { more } : {}), tries: 0 }
    this.update(record, { state: 'waiting-user', approval: 'start', startApproved: undefined, startKey: this.seenKey({ ...record, reopen }), deliverApproved: undefined, deliverKey: undefined, handbacks, ...(observed ? { observed } : {}), reportAt: at, attempts: 0, revision: null,
      startFacts, startPending: startFacts ? undefined : true, continueRef: undefined, message: `${message}。${REWORK_APPROVAL_MESSAGE}`,
      notice: { kind: 'handed-back', at, message },
      reopen })
    this.event(record.id, SOURCE_RUN_EVENT.pullHandedBack, { stage: 'execution', repoPath: verdict.repoPath, number: verdict.number, kind: verdict.handoff, ids: verdict.ids, keys: verdict.keys, count }, at)
    void this.tick()
  }
  // No longer followed: the task stays where it is, and the user hears why when it is theirs.
  private settle(record: FixRecord, settled: NonNullable<FixRecord['settled']>, message: string, patch: Partial<FixRecord> = {}, notice = 'settled'): void {
    this.update(record, { ...patch, settled, message, notice: { kind: notice, at: settled.at, message } })
    this.event(record.id, SOURCE_RUN_EVENT.observationEnded, { stage: 'execution', cause: settled.cause, message }, settled.at)
  }
  // Sends what core owes the agent; a try that fails is made again a while later, a few times at most.
  private async reopen(record: FixRecord, task: Task): Promise<void> {
    const step = record.reopen
    if (!step || !this.deps.reopen) return
    if (step.retryAt !== undefined && this.now() < step.retryAt) return
    const what = step.kind === 'rework' ? '返工' : `PR #${step.number} 的反馈`
    const waiting = `等待执行 Agent 空出位置，再把${what}交给它`
    let failure: string | null = null
    let wait = !!this.deps.conversation(task)?.starting
    if (!wait) {
      try {
        if (!(await this.deps.reopen(task, step))) failure = '消息还没有送出'
      } catch (error) {
        // A comment the user let go was edited since: theirs to look at again.
        if (error instanceof Rejection && error.reason === 'source-comments-changed') {
          const current = this.live(record.id)
          if (step.kind === 'rework') this.askRework(current, `事项评论在你确认后被改过。${REWORK_APPROVAL_MESSAGE}`)
          // Pull request feedback reading otherwise than the user let it go: asked about again.
          else this.update(current, { state: 'waiting-user', approval: 'start', startApproved: undefined, startKey: this.seenKey(current), reopen: { ...step, text: undefined, tries: 0, retryAt: undefined }, message: `${error.message}。${REWORK_APPROVAL_MESSAGE}` })
          return
        }
        wait = error instanceof Rejection && REOPEN_WAITS.has(error.reason)
        failure = (error instanceof Error ? error.message : String(error)).slice(0, 500)
      }
    }
    const current = this.live(record.id)
    if (JSON.stringify(current.reopen) !== JSON.stringify(step)) return
    if (wait) { if (current.message !== waiting) this.update(current, { message: waiting }); return }
    // What the round is about goes back on show in place of a try's note.
    const round = step.kind === 'rework' ? REWORKING : current.notice?.message ?? null
    if (failure === null) { this.update(current, { reopen: undefined, ...(current.message !== round ? { message: round } : {}) }); return }
    const tries = step.tries + 1
    const delay = REOPEN_BACKOFF_MS[tries - 1]
    if (delay === undefined) { this.update(current, { state: 'waiting-user', reopen: undefined, message: `没能把${what}交给 Agent：${failure}` }); return }
    this.update(current, { reopen: { ...step, tries, retryAt: this.now() + delay }, message: `${what}还没能交给 Agent，稍后再试：${failure}` })
  }
  // What the user's go-ahead for a start names: the task as it reads now, a rework's unsent comments
  // by what each says (read since it was sent back), or a pull request's feedback by its ids.
  private seen(record: FixRecord, task: Task): { key: string; comments?: Record<string, string>; shown?: SourceComment[] } {
    const step = record.reopen
    if (!step) return { key: startContent(task) }
    if (step.kind === 'pull') return { key: digest([step.ref, step.ids]) }
    const pending = this.deps.reworkComments ? this.deps.reworkComments(task, step.at ?? 0) : { synced: true, comments: {} }
    if (pending && !pending.synced) throw new Rejection('source-comments-syncing', pending.problem ? `还没能读到打回之后的评论，会再试：${pending.problem.slice(0, 500)}` : '还在读取打回之后的评论，请稍后再确认')
    if (pending?.shown && !fitsOneSend(pending.shown)) throw new Rejection('source-comments-too-many', '打回之后的评论太多，一次交不完，请接手任务后自己处理')
    const comments = pending?.comments ?? {}
    return { key: digest(Object.entries(comments).sort(([a], [b]) => a.localeCompare(b, 'en'))), comments, shown: pending?.shown ?? [] }
  }
  // What the go-ahead a task waits on lets go, read with the revision that names it: the card shows
  // this and gives that revision back, so what the user read is all it lets go.
  async approvalView(id: string): Promise<SourceFixApproval | null> {
    const record = this.store.get(id)
    if (record?.state !== 'waiting-user' || !record.approval || record.stop) return null
    const task = record.taskId ? this.deps.task(record.taskId) : null
    if (!task) return null
    if (record.approval === 'deliver') return this.deliverView(record, task)
    if (record.awaitsReply) {
      const pending = record.reply ? this.deps.questions?.pendingReply(record.reply.question) : null
      if (!pending) return { step: 'start', kind: 'reply', revision: null, pending: '正在读取事项上的回复' }
      if (!fitsOneSend(pending.shown)) return { step: 'start', kind: 'reply', revision: null, pending: REPLIES_TOO_MANY }
      return this.issue(id, replyKey(record.reply!.question, pending.comments), { step: 'start', kind: 'reply', comments: pending.shown })
    }
    const step = record.reopen
    if (!step) return { step: 'start', kind: 'task', revision: record.startKey ?? null }
    if (step.kind === 'pull') {
      const text = this.deps.pullText ? await this.deps.pullText(task, step).catch((error: unknown) => error instanceof Error ? error : new Error(String(error))) : null
      if (text instanceof Error) return { step: 'start', kind: 'pull', revision: null, pending: text.message.slice(0, 500) }
      if (text !== null && text.length > 500_000) return { step: 'start', kind: 'pull', revision: null, pending: 'PR 的反馈太长，这里显示不下，请到 PR 页面处理后接手任务' }
      return this.issue(id, this.seen(record, task).key, { step: 'start', kind: 'pull', pull: { number: step.number, handoff: step.handoff, ids: step.ids, ...(step.more ? { more: step.more } : {}), ...(text !== null ? { text } : {}) } }, text !== null ? handoffDigest(text) : undefined)
    }
    try {
      const seen = this.seen(record, task)
      return this.issue(id, seen.key, { step: 'start', kind: 'rework', comments: seen.shown ?? [], ...(this.deps.issueMoved?.(task) ? { issueChanged: true } : {}) })
    } catch (error) {
      if (error instanceof Rejection) return { step: 'start', kind: 'rework', revision: null, pending: error.message }
      throw error
    }
  }
  // A delivery's: the commits its key names, read at those commits (not the worktree, which may
  // move), and the summary; the key checked first so a card waits while the code is changing.
  private async deliverView(record: FixRecord, task: Task): Promise<SourceFixApproval> {
    const report = this.deps.taskReport(task)
    const now = `${await this.deps.revision(task).catch(() => null)}@${report?.updatedAt}`
    const waiting = { step: 'deliver' as const, kind: 'deliver' as const, revision: null, pending: '改动正在更新，请稍后' }
    const heads = record.revision ? revisionHeads(record.revision) : null
    if (!record.deliverKey || !this.deps.changes || !heads || now !== record.deliverKey) return waiting
    const repos = await this.deps.changes(task, heads).catch(() => null)
    if (!repos) return waiting
    // Pushing would send commits from under where the task started, which the card cannot list as its.
    const unshared = repos.find((repo) => repo.unshared !== undefined && repo.unshared !== 0)
    if (unshared) return { step: 'deliver', kind: 'deliver', revision: null, pending: unshared.unshared === null
      ? `读不出 ${path.basename(unshared.path)} 的任务分支起点是否都已在要推送的远端上，Antumi 不会自动推送。请接手任务后自己推送`
      : `${path.basename(unshared.path)} 的任务分支起点上有 ${unshared.unshared} 个要推送的远端没有的提交，推送会把它们一起带上，Antumi 不会自动推送。请接手任务后自己推送` }
    return this.issue(record.id, record.deliverKey, { step: 'deliver', kind: 'deliver', repos: repos.map((repo) => ({ path: repo.path, commits: repo.commits, ...(repo.more ? { more: repo.more } : {}), files: repo.files })), summary: report ? [report.text, report.verification].filter(Boolean).join('\n\n') : null })
  }
  // A card's view with the revision its go-ahead gives back: one of its own, which names the key
  // it was read under, so a go-ahead lets go only what some card showed (approveShown).
  private issue(id: string, key: string, view: Omit<SourceFixApproval, 'revision'>, text?: string): SourceFixApproval {
    const revision = digest([key, view, randomUUID()])
    const shown = this.shown.get(id) ?? new Map<string, { key: string; text?: string }>()
    shown.set(revision, { key, ...(text !== undefined ? { text } : {}) })
    for (const old of [...shown.keys()].slice(0, Math.max(0, shown.size - 8))) shown.delete(old)
    this.shown.set(id, shown)
    return { ...view, revision }
  }
  // The user's go-ahead from a card (sources.approveFix). A rework, pull request feedback or
  // delivery names the revision its card was shown with, so it lets go what the card showed and
  // nothing a client could name without it (the key itself goes out with the run); a first start
  // names the task the detail shows.
  approveShown(id: string, step: 'start' | 'deliver', revision?: string): void {
    const record = this.store.get(id)
    const shown = revision ? this.shown.get(id)?.get(revision) : undefined
    if (shown === undefined && (step === 'deliver' || record?.reopen || record?.awaitsReply)) throw new Rejection('source-fix-changed', '请在任务详情里查看这次确认会放行的内容后再确认')
    this.approve(id, step, shown?.key ?? revision, shown?.text)
  }
  // What the waiting card names for the user to see, once it can be told (read again when they go ahead).
  private seenKey(record: FixRecord): string | undefined {
    const task = record.taskId ? this.deps.task(record.taskId) : null
    try { return task ? this.seen(record, task).key : undefined } catch { return undefined }
  }
  // The issue read again for a task waiting on the user's go-ahead: the card names what is there now.
  refreshSeen(taskId: string): void {
    const record = this.store.forTask(taskId)
    if (record?.state !== 'waiting-user' || record.approval !== 'start' || record.stop) return
    const key = this.seenKey(record)
    if (key && key !== record.startKey) this.update(record, { startKey: key })
  }
  private askRework(record: FixRecord, message: string): void {
    // A new request: a batch readied under the old one is not sent in place of what is approved now.
    const reopen = record.reopen?.kind === 'rework' ? { ...record.reopen, requestId: randomUUID(), comments: undefined, tries: 0, retryAt: undefined } : record.reopen
    if (record.reopen?.kind === 'rework') this.deps.dropRequest?.(record.reopen.requestId)
    this.update(record, { state: 'waiting-user', approval: 'start', startApproved: undefined, startKey: this.seenKey({ ...record, reopen }), reopen, message })
  }
  // The user's go-ahead for what a task waits on: its start, or its delivery as it was checked.
  // A delivery's go-ahead names the code the user looked at: changed since, it lets nothing out.
  // text: for pull request feedback, a digest of the message the user read (approveShown).
  approve(id: string, step: 'start' | 'deliver', revision?: string, text?: string): void {
    const record = this.store.get(id)
    if (record?.state !== 'waiting-user' || record.approval !== step || record.stop) throw new Rejection('invalid-params', '这个任务没有在等你确认这一步')
    if (step === 'deliver' && (!record.deliverKey || revision !== record.deliverKey)) throw new Rejection('invalid-params', '改动或总结和你查看时不一样了，请重新查看')
    if (step === 'start' && record.awaitsReply) { this.approveReply(record, revision); return }
    const task = step === 'start' && record.taskId ? this.deps.task(record.taskId) : null
    if (step === 'start' && !task) throw new Rejection('not-found', '关联任务已被删除')
    // A start's go-ahead names what the user read: the task as it is, or the comments a rework sends.
    const seen = task ? this.seen(record, task) : null
    if (seen && revision !== seen.key) {
      if (record.startKey !== seen.key) this.update(record, { startKey: seen.key })
      throw new Rejection('source-fix-changed', CHANGED_SINCE_SEEN)
    }
    const reopen = record.reopen?.kind === 'rework' ? { ...record.reopen, comments: seen?.comments ?? {} }
      : record.reopen?.kind === 'pull' ? { ...record.reopen, text } : record.reopen
    this.update(record, seen
      // A rework's go-ahead sends what it owes the agent (reopen); a first one starts the task.
      ? { state: record.reopen ? 'working' : 'preparing', approval: undefined, startApproved: seen.key, startKey: undefined, reopen, message: record.reopen?.kind === 'rework' ? REWORKING : null }
      : { state: 'opening-pr', approval: undefined, deliverApproved: record.deliverKey, deliverKey: undefined, message: null })
    this.event(id, SOURCE_RUN_EVENT.userApproved, { stage: 'execution', step, ...(step === 'deliver' ? { revision: record.deliverKey } : {}) })
    void this.tick()
  }
  // The go-ahead for a reply to the task's question: the comments as the user read them go.
  private approveReply(record: FixRecord, revision?: string): void {
    const pending = record.reply ? this.deps.questions?.pendingReply(record.reply.question) : null
    if (!record.reply || !pending || revision !== replyKey(record.reply.question, pending.comments)) throw new Rejection('source-fix-changed', CHANGED_SINCE_SEEN)
    if (!fitsOneSend(pending.shown)) throw new Rejection('source-comments-too-many', REPLIES_TOO_MANY)
    this.update(record, { approval: undefined, reply: { question: record.reply.question, comments: pending.comments }, message: REPLY_GOING_ON })
    this.event(record.id, SOURCE_RUN_EVENT.userApproved, { stage: 'execution', step: 'start' })
    void this.tick()
  }
  // The user going on from a stop for the issue's change: the issue as it is now becomes the start,
  // and the agent, started again if the stop ended it, is told to go on where its turn was cut short.
  async proceed(id: string): Promise<void> {
    const record = this.store.get(id)
    if (!record || !stopped(record)) throw new Rejection('invalid-params', '这个任务没有因事项变化而停下')
    const run = this.deps.candidates().find((each) => each.id === id)
    const allowed = run ? this.deps.allowed(run) : false
    if (allowed === null) throw new Rejection('source-unavailable', '暂时读不到来源，请稍后再点继续')
    if (!run || !allowed) throw new Rejection('source-changed', '自动处理已关闭或来源已变更')
    const task = record.taskId ? this.deps.task(record.taskId) : null
    if (!task) throw new Rejection('not-found', '关联任务已被删除')
    // Going on into a stop still under way would be cut short with it, or held in its queue.
    await this.stopping.get(id)
    const chat = this.deps.conversation(task)
    if (!chat || (chat.sessionId === null && !(task.squadId && this.idle(task)))) {
      if (!this.deps.resume) throw new Rejection('agent-exited', '任务会话已退出，请打开任务继续')
      this.resuming.add(id)
      try { await this.deps.resume(task) }
      catch (error) { throw new Rejection('agent-exited', `任务的 Agent 没能重新启动，请稍后再点继续：${error instanceof Error ? error.message : String(error)}`) }
      finally { this.resuming.delete(id) }
    }
    if (this.closed) throw new Rejection('source-fix-taken-over', 'Antumi 正在退出')
    const facts = await this.deps.checks?.facts(run, `execution:${id}`) ?? null
    const current = this.store.get(id)
    if (this.closed || !current?.stop || !stopped(current)) return
    const at = Date.now()
    const startFacts = facts ? runFacts(facts, at) : undefined
    // A reply that came as it stopped goes on with it, under its own request id: it is the go-on.
    const reply = this.deps.questions?.resume(id, 'execution') ?? false
    const ref = current.interrupted && !reply ? continueRefFor(id, current.stop.at) : current.continueRef
    this.update(current, { ...(reply ? { state: 'waiting-user', awaitsReply: true, message: REPLY_GOING_ON } : { state: 'working', message: null }),
      revision: null, deliverApproved: undefined, deliverKey: undefined, stop: undefined, interrupted: undefined, startFacts, startPending: startFacts ? undefined : true, continueRef: ref })
    this.event(id, SOURCE_RUN_EVENT.userContinued, { stage: 'execution', ...(startFacts ? { startFacts } : {}), ...(ref ? { ref } : {}), ...(reply ? { reply: true } : {}) }, at)
    void this.tick()
  }
  // The analysis going on from its issue's change: a task it already opened starts from the same
  // facts, rather than stopping for that change once it works.
  analysisContinued(id: string, startFacts: SourceRunFacts | undefined): void {
    const record = this.store.get(id)
    if (this.closed || !record || TERMINAL.has(record.state)) return
    this.update(record, { startFacts, startPending: startFacts ? undefined : true })
    if (startFacts) this.event(id, SOURCE_RUN_EVENT.startFacts, { stage: 'execution', ...startFacts }, startFacts.at)
  }
  private now(): number { return this.deps.now?.() ?? Date.now() }
  // The history beside the record: failing to write it never holds up what it records.
  private event(id: string, kind: string, detail: Record<string, unknown>, at?: number): void {
    try { this.deps.events?.append(id, kind, detail, at) }
    catch (error) { console.error('[antumi-core] recording a source run event failed:', error) }
  }
  private update(record: FixRecord, patch: Partial<FixRecord>): FixRecord {
    // A step begun before the stop must not undo it.
    const stored = this.store.get(record.id)
    if (stored && stopped(stored) && !record.stop) throw new Rejection('source-fix-taken-over')
    // A change of state ends what waited on the user's go-ahead, unless it is what waits now.
    // A start's go-ahead read now: with the task's updatedAt it was read from.
    const at = patch.startKey && record.taskId ? { startAt: this.deps.task(record.taskId)?.updatedAt } : 'startKey' in patch ? { startAt: undefined } : {}
    const next = this.store.save({ ...record, ...('state' in patch && !('approval' in patch) ? { approval: undefined } : {}), ...patch, ...at })
    // A go-ahead given, ended or asked for anew: the cards shown for the one before let nothing go,
    // even where the next names the same content (a second rework on the same comments).
    if (stored && (stored.approval !== next.approval || stored.startKey !== next.startKey || stored.deliverKey !== next.deliverKey || stored.reopen?.ref !== next.reopen?.ref)) this.shown.delete(next.id)
    this.deps.changed(next.id, info(next))
    return next
  }
}
