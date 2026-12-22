import { useEffect, useState, type ReactNode } from 'react'
import { SOURCE_RUN_AWAITING_REPLY, SOURCE_RUN_STOPPED, type AutoInvestigationRun, type SourceFixApproval, type SourceFixInfo } from '@antumi/protocol'
import { dayAndTime } from '../labels'
import { perform, selectTask, useCore } from '../core-store'
import { t } from '../i18n'
import { shownText } from './shown-text'
import { SourceRunStopNotice } from './SourceRunStop'
import { AnalysisQuestion, SourceQuestionNotice, SourceQuestionReview } from './SourceQuestion'
import { autoInvestigationReason, autoInvestigationStatus } from './AutoInvestigationSettings'
import { automationGroup, fixStateText, fixTone, reworkFacts, settledText, type AutomationTone } from '../source-automation'

// Where an automatic run stands, read in one order wherever it shows: the state, what went on
// after the handover beside it, why on the lines below, and the ways on last.
export function AutomationStatus({ tone, state, facts = [], children }: { tone: AutomationTone; state: string; facts?: readonly string[]; children?: ReactNode }) {
  return <div className="source-fix-status" data-tone={tone} role="status">
    <div className="source-fix-head">
      <span className="source-fix-state">{state}</span>
      {facts.map((fact) => <span key={fact} className="source-fix-fact">{fact}</span>)}
    </div>
    {children}
  </div>
}

// A task that waits on the user's go-ahead: to start, or to push what was checked. Why, and the way on.
// Either go-ahead is given only where the task is in front of the user (approvable), with what it
// will do or what it changed: elsewhere they are sent to the task's detail to read it first. There,
// a core with source-fix-approval-view tells what the go-ahead lets go with the revision naming it
// (FixApprovalView), and the go-ahead gives that revision back: what is shown is all it lets go.
function FixApproval({ runId, step, revision, revisionAt, message, taskId, approvable, onContinued, children }: { runId: string; step: 'start' | 'deliver'; revision?: string; revisionAt?: number; message: string | null; taskId: string | null; approvable: boolean; onContinued?: (run: AutoInvestigationRun) => void; children?: ReactNode }) {
  const rpc = useCore((s) => s.rpc)
  const [busy, setBusy] = useState(false)
  const [view, setView] = useState<SourceFixApproval | null | undefined>(undefined)
  const [reads, setReads] = useState(0)
  const viewed = approvable && !!rpc?.features.includes('source-fix-approval-view')
  // Read again whenever core names another revision, or a go-ahead was turned down for a change.
  useEffect(() => {
    setView(undefined)
    if (!viewed || !rpc) return
    let live = true
    void rpc.call('sources.fixApproval', { id: runId }).then((value) => { if (live) setView(value) }, () => { if (live) setView(null) })
    return () => { live = false }
  }, [viewed, rpc, runId, step, revision, reads])
  // A rework's or a reply's comments read again as the issue is: the card shows the ones the go-ahead names now.
  const rework = view?.kind === 'rework' || view?.kind === 'reply'
  useEffect(() => {
    if (!viewed || !rpc || !rework) return
    return rpc.on('sources.updatesChanged', () => setReads((count) => count + 1))
  }, [viewed, rpc, rework])
  // The go-ahead names the task as core read it: one shown here from before that waits for the newer.
  const shownAt = useCore((s) => taskId ? s.tasks[taskId]?.updatedAt : undefined)
  const kind = viewed ? view?.kind : step === 'deliver' ? 'deliver' : 'task'
  const named = !viewed || kind === 'task' ? revision : view?.revision ?? undefined
  const behind = kind === 'task' && step === 'start' && revisionAt !== undefined && (shownAt === undefined || shownAt < revisionAt)
  const ready = !!named && (!viewed || (view !== undefined && view !== null && view.step === step))
  const approve = async () => {
    if (busy || !ready) return
    setBusy(true)
    try {
      const run = await perform((rpc) => rpc.call('sources.approveFix', { id: runId, step, ...(named ? { revision: named } : {}) }))
      if (run) onContinued?.(run)
      else setReads((count) => count + 1)
    } finally { setBusy(false) }
  }
  return <div className="source-run-stop">
    <p className="source-fix-reason" data-attention>{message || t(step === 'start' ? 'SourceFix.approveStartHint' : 'SourceFix.approveDeliverHint')}</p>
    {viewed && view && <FixApprovalView view={view} />}
    {!viewed && step === 'deliver' && revision && <p className="muted">{t('SourceFix.approveRevision', { revision: revisionCommits(revision) })}</p>}
    <div className="source-fix-actions">
      {!approvable ? taskId && <button type="button" className="button" onClick={() => selectTask(taskId, 'detail')}>{t('SourceFix.reviewInTask')}</button>
        : busy ? <span className="muted">{t('SourceRunStop.continuing')}</span>
        : behind ? <span className="muted">{t('SourceFix.approveUpdating')}</span>
        : !ready ? <span className="muted">{view?.pending ?? t('SourceFix.approveLoading')}</span>
        : <button type="button" className="button" data-tooltip={t(step === 'start' ? 'SourceFix.approveStartHint' : 'SourceFix.approveDeliverHint')} onClick={() => void approve()}>{t(step === 'start' ? 'SourceFix.approveStart' : 'SourceFix.approveDeliver')}</button>}
      {children}
    </div>
  </div>
}


// The commit a delivery's revision names in each repo, for a core that shows no more of it.
function revisionCommits(revision: string): string {
  try {
    const repos = JSON.parse(revision.slice(0, revision.lastIndexOf('@'))) as Array<{ head?: unknown }>
    return repos.map((repo) => typeof repo.head === 'string' ? repo.head.slice(0, 12) : '?').join(', ')
  } catch { return '?' }
}

// What a go-ahead lets go, as core read it: the comments a rework sends, the pull request's
// feedback, or the commits, files and summary a delivery pushes. A first start shows nothing here:
// the detail it sits in is the task it starts.
function FixApprovalView({ view }: { view: SourceFixApproval }) {
  if ((view.kind === 'rework' || view.kind === 'reply') && view.comments) {
    return <div className="snapshot-comments source-fix-approval-view">
      {view.issueChanged && <span className="muted">{t('SourceFix.approveIssueChanged')}</span>}
      <span className="muted">{view.comments.length > 0 ? t('SourceFix.approveComments', { count: view.comments.length }) : t('SourceFix.approveNoComments')}</span>
      {view.comments.map((comment) => (
        <article key={comment.id} className="snapshot-comment">
          <span className="muted">{shownText(comment.author)} · {dayAndTime(comment.updatedAt ?? comment.createdAt)}
            {(comment.images?.length ?? 0) > 0 && ` · ${t('SourceFix.approveImagesLeft', { count: comment.images!.length })}`}
            {comment.truncated && ` · ${t('SourceFix.approveTruncated')}`}</span>
          <p className="snapshot-comment-body source-fix-approval-text">{shownText(comment.markdown)}</p>
        </article>
      ))}
    </div>
  }
  if (view.kind === 'pull' && view.pull) {
    const count = view.pull.ids.length + (view.pull.more ?? 0)
    return <div className="snapshot-comments source-fix-approval-view">
      <span className="muted">{t(view.pull.handoff === 'checks' ? 'SourceFix.approvePullChecks' : 'SourceFix.approvePullReviews', { number: view.pull.number, count })}</span>
      {view.pull.text && <p className="snapshot-comment-body source-fix-approval-text">{shownText(view.pull.text)}</p>}
    </div>
  }
  if (view.kind === 'deliver' && view.repos) {
    return <div className="snapshot-comments source-fix-approval-view">
      {view.repos.map((repo) => (
        <article key={repo.path} className="snapshot-comment">
          <span className="muted">{shownText(repo.path)}</span>
          {repo.commits.map((commit) => <span key={commit.sha} className="mono">{commit.sha.slice(0, 12)} {shownText(commit.subject)}
            {commit.body && <pre className="source-fix-approval-text">{shownText(commit.body)}</pre>}</span>)}
          {(repo.more ?? 0) > 0 && <span className="muted">{t('SourceFix.approveMoreCommits', { count: repo.more! })}</span>}
          {repo.files.map((file) => <span key={file.path} className="mono">{file.kind} {shownText(file.path)}{file.additions !== null ? ` +${file.additions}` : ''}{file.deletions !== null ? ` -${file.deletions}` : ''}</span>)}
        </article>
      ))}
      {view.summary && <article className="snapshot-comment">
        <span className="muted">{t('SourceFix.approveSummary')}</span>
        <p className="snapshot-comment-body source-fix-approval-text">{shownText(view.summary)}</p>
      </article>}
    </div>
  }
  return null
}

// runId: the run the task belongs to, so a stop for the issue's change can be gone on from here.
export function SourceFixStatus({ info, showTaskLink = true, runId, approvable = false, onContinued }: { info: SourceFixInfo; showTaskLink?: boolean; runId?: string; approvable?: boolean; onContinued?: (run: AutoInvestigationRun) => void }) {
  const stop = runId && info.state === 'waiting-user' ? info.stop : undefined
  // Waiting on a reply to what it asked on the issue: told as such, not as needing the user.
  const asked = info.state === 'waiting-user' && !stop && info.question?.state === 'asked' ? info.question : undefined
  // Held until the user has read it and lets it go on the issue.
  const review = runId && info.state === 'waiting-user' && !stop && info.question?.state === 'review' ? info.question : undefined
  // No longer followed in review: why, in place of the message that said so.
  const settled = info.state === 'ready' && info.settled ? info.settled : undefined
  const tone = fixTone(info)
  const taskLink = showTaskLink && info.taskId
  const links = (taskLink || info.urls.length > 0) && <>
    {taskLink && <button type="button" className="link-button" onClick={() => selectTask(info.taskId)}>{t('SourceFix.openTask')}</button>}
    {info.urls.map((url) => <a key={url} className="link-button" href={url} target="_blank" rel="noreferrer">{url}</a>)}
  </>
  return <AutomationStatus tone={tone} state={fixStateText(info)} facts={reworkFacts(info)}>
    {stop && runId ? <SourceRunStopNotice runId={runId} stop={stop} message={info.message} onContinued={onContinued}>{links}</SourceRunStopNotice>
      : runId && info.state === 'waiting-user' && info.approval ? <FixApproval runId={runId} step={info.approval} revision={info.revision} revisionAt={info.revisionAt} message={info.message} taskId={info.taskId} approvable={approvable} onContinued={onContinued}>{links}</FixApproval>
      : review && runId ? <SourceQuestionReview runId={runId} stage="execution" question={review}>{links}</SourceQuestionReview>
      : asked ? <SourceQuestionNotice question={asked} updates={info.taskId ? { kind: 'task', id: info.taskId } : undefined}>{links}</SourceQuestionNotice>
      : <>
        {settled ? <p className="source-fix-reason" data-attention={settled.attention || undefined}>{settledText(settled, info.message)}</p>
          : info.message && <p className="source-fix-reason" data-attention={tone === 'attention' || undefined} title={info.message}>{info.message}</p>}
        {links && <div className="source-fix-actions">{links}</div>}
      </>}
  </AutomationStatus>
}

// An analysis stopped for the issue's change, with the way on; nothing for any other state.
export function AnalysisStop({ run, onContinued }: { run: AutoInvestigationRun; onContinued?: (run: AutoInvestigationRun) => void }) {
  if (run.status !== 'waiting-user' || run.reason !== SOURCE_RUN_STOPPED || !run.stop) return null
  return <SourceRunStopNotice runId={run.id} stop={run.stop} message={run.message} onContinued={onContinued} />
}

// An analysis where it stands, with why when it waits on someone and the way on when it stopped.
export function AnalysisStatus({ run, onContinued }: { run: AutoInvestigationRun; onContinued?: (run: AutoInvestigationRun) => void }) {
  const tone = automationGroup(run) ?? 'idle'
  const waiting = run.status === 'waiting-user' && (run.reason === SOURCE_RUN_STOPPED || run.reason === SOURCE_RUN_AWAITING_REPLY)
  const reason = !waiting && tone === 'attention' ? autoInvestigationReason(run.reason, run.message, run) : null
  // A reply nobody can be told the author of is on the user, so the state says so, not 「等回复」.
  const state = tone === 'attention' && run.reason === SOURCE_RUN_AWAITING_REPLY ? t('AutoInvestigation.status.waiting-user') : autoInvestigationStatus(run.status, run.reason)
  return <AutomationStatus tone={tone} state={state}>
    <AnalysisStop run={run} onContinued={onContinued} />
    <AnalysisQuestion run={run} />
    {reason && <p className="source-fix-reason" data-attention title={reason}>{reason}</p>}
  </AutomationStatus>
}

// The automatic run of a conversation or of the task it became: where its task is, and a stop for
// the issue's change in either stage. A core without source-run-reconcile tells of the task alone.
// Whether an analysis's task waits on the user's go-ahead to start: then what its agent would read
// is shown whole, as written (SourceSnapshotCard), whatever state the task itself is in.
export function useAwaitingStart(id: string | null): boolean {
  const rpc = useCore((state) => state.rpc)
  const [awaiting, setAwaiting] = useState(false)
  useEffect(() => {
    setAwaiting(false)
    if (!id || !rpc?.features.includes('source-auto-fix')) return
    let live = true
    const take = (info: SourceFixInfo | null | undefined) => { if (live) setAwaiting(info?.state === 'waiting-user' && info.approval === 'start') }
    void rpc.call('sources.fix', { id }).then(take, () => {})
    const unsubscribe = rpc.on('sources.autoInvestigationChanged', ({ run }) => { if (run?.id === id) take(run.fix) })
    return () => { live = false; unsubscribe() }
  }, [rpc, id])
  return awaiting
}

export function ConversationSourceFix({ id, showTaskLink, approvable = false }: { id: string; showTaskLink?: boolean; approvable?: boolean }) {
  const rpc = useCore((state) => state.rpc)
  const [info, setInfo] = useState<SourceFixInfo | null>(null)
  const [run, setRun] = useState<AutoInvestigationRun | null>(null)
  useEffect(() => {
    setInfo(null); setRun(null)
    if (!rpc?.features.includes('source-auto-fix')) return
    let live = true
    const whole = rpc.features.includes('source-run-reconcile')
    if (whole) void rpc.call('sources.autoInvestigation', { id }).then((value) => { if (live) { setRun(value); setInfo(value?.fix ?? null) } }, () => {})
    else void rpc.call('sources.fix', { id }).then((value) => { if (live) setInfo(value) }, () => {})
    const unsubscribe = rpc.on('sources.autoInvestigationChanged', ({ run }) => {
      if (run?.id !== id) return
      if (whole) setRun(run)
      if (run.fix) setInfo(run.fix)
    })
    return () => { live = false; unsubscribe() }
  }, [rpc, id])
  const continued = (next: AutoInvestigationRun) => { setRun(next); if (next.fix) setInfo(next.fix) }
  const waiting = run?.status === 'waiting-user' && (run.reason === SOURCE_RUN_STOPPED || run.reason === SOURCE_RUN_AWAITING_REPLY)
  return <>
    {run && waiting && <AnalysisStatus run={run} onContinued={continued} />}
    {info && <SourceFixStatus info={info} showTaskLink={showTaskLink} runId={run ? id : undefined} approvable={approvable} onContinued={continued} />}
  </>
}
