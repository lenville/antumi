import { PluginOriginPill } from './PluginOriginPill'
import { SourceUpdatesPanel } from './SourceUpdatesPanel'
import { SourceWritebackPanel } from './SourceWritebackPanel'
import { localized, t, tr } from '../i18n'
import { useState, type ReactNode } from 'react'
import { checkChangePrimary, checkEditProjects, shortTaskId, type Task } from '@antumi/protocol'
import { selectConversation, selectTask, updateTask, useCore, useTaskCancelSupported } from '../core-store'
import { agentLabel, dayAndTime } from '../labels'
import { shownText } from './shown-text'
import { saveTaskText, unsavedTaskText, useTaskSaveState, type SaveState } from '../unsaved-edits'
import { MarkdownEditor } from './MarkdownEditor'
import { SourceLink } from './SourceLink'
import { SourceSnapshotCard } from './SourceSnapshotCard'
import { ConversationSourceFix, useAwaitingStart } from './SourceFixStatus'
import { TaskChannelSourceCard } from './TaskChannelSourceCard'
import { BoardCrumb } from './TaskBoard'
import { TaskAlerts } from './TaskAlerts'
import { TaskPlanCard } from './TaskPlanCard'
import { TaskImages, useImageAdder } from './TaskImages'
import { reopenTask, TaskStatusMenu, TaskSteps, TaskToolbar } from './TaskActions'
import { DependencyPicker, TaskDependents } from './DependencyPicker'
import { ProjectPicker } from './ProjectPicker'
import { TaskStarts } from './TaskStarts'
import { TaskAutoRun } from './TaskAutoRun'
import { PluginBadges } from './PluginBadges'

// Drafts are local and saved on blur so a remote update never clobbers typing.
function useDraft(value: string, save: (next: string) => void) {
  const [draft, setDraft] = useState(value)
  return {
    value: draft,
    onChange: (e: { target: { value: string } }) => setDraft(e.target.value),
    onBlur: () => {
      if (draft !== value) {
        save(draft)
      }
    }
  }
}

const SAVE_TEXT: Record<SaveState, string> = localized(() => ({
  saving: t('McpSettingsSection.saving'),
  saved: t('TaskDetail.saved'),
  failed: t('TaskDetail.saveFailedRetriesAutomaticallyAfterCoreReconnects')
}))

function SaveIndicator({ taskId }: { taskId: string }) {
  const state = useTaskSaveState(taskId)
  return state && <span className="save-state" data-state={state} role="status">{SAVE_TEXT[state]}</span>
}

// Why a task was cancelled, and the way back; how many times it was redone, why last, and where the
// earlier goes are kept. From before redoing kept the task: which task a redo came from, or took over.
function Lineage({ task, tasks }: { task: Task; tasks: Record<string, Task> }) {
  const link = (other: Task) => (
    <button type="button" className="link-button" onClick={() => selectTask(other.id)}>
      {t('labels.quoted', { text: other.title })}
    </button>
  )
  const reopenable = useTaskCancelSupported()
  if (task.status === 'abandoned') {
    const successor = Object.values(tasks).find((other) => other.derivedFrom === task.id)
    const reason = task.abandonReason
    if (!successor && reopenable) {
      const reopen = (children: ReactNode) => <button type="button" className="link-button" onClick={() => void reopenTask(task)}>{children}</button>
      return <p className="lineage" data-abandoned="true">{reason ? tr('TaskDetail.cancelledBecauseReopen', { reason, link: reopen }) : tr('TaskDetail.cancelledReopen', { link: reopen })}</p>
    }
    const next = successor && tr('TaskDetail.continuedByThisWorktreeRemainsOnDisk', { value1: link(successor) })
    return <p className="lineage" data-abandoned="true">{reason ? tr('TaskDetail.cancelledBecause', { reason, next }) : tr('TaskDetail.cancelled', { next })}</p>
  }
  const last = task.attempts.at(-1)
  if (last) {
    const branches = task.attempts.flatMap((attempt) => attempt.branches.map((kept) => kept.branch))
    const previous = branches.length > 0 && tr('TaskDetail.previousChangesAreOnBranch', { value1: <span className="mono">{branches.join(t('labels.listSeparator'))}</span> })
    return (
      <p className="lineage">{last.reason
        ? tr('TaskDetail.redoneTimesBecause', { count: task.attempts.length, reason: last.reason, previous })
        : tr('TaskDetail.redoneTimes', { count: task.attempts.length, previous })}</p>
    )
  }
  const predecessor = task.derivedFrom ? tasks[task.derivedFrom] : undefined
  if (!predecessor) {
    return null
  }
  return (
    <p className="lineage">{predecessor.abandonReason
      ? tr('TaskDetail.redoneFromAbandonedBecause', { task: link(predecessor), reason: predecessor.abandonReason })
      : tr('TaskDetail.redoneFromAbandoned', { task: link(predecessor) })}</p>
  )
}

export function TaskDetail({ taskId }: { taskId: string }) {
  const task = useCore((s) => s.tasks[taskId])
  if (!task) {
    return null
  }
  return <TaskDetailBody task={task} />
}

// The task as its agent will read it, and who that agent is: the details as written, no link
// hidden behind its text, and the saved agent, model and provider the analysis picked.
function TaskReview({ task }: { task: Task }) {
  const profile = useCore((s) => (task.profileId ? s.agentProfiles[task.profileId]?.name ?? null : null))
  const runner = [
    profile ?? (task.profileId ? task.profileId : null),
    task.agent ? agentLabel(task.agent) : null,
    task.launch.model ? tr('SourceFix.reviewModel', { model: task.launch.model }) : null,
    task.launch.modelProvider ? tr('SourceFix.reviewProvider', { provider: task.launch.modelProvider }) : null
  ].filter(Boolean).join(' · ')
  return (
    <section className="source-fix-review" aria-label={t('SourceFix.reviewHeading')}>
      <h3>{t('SourceFix.reviewHeading')}</h3>
      <dl className="props">
        <dt>{t('SourceFix.reviewRunner')}</dt>
        <dd>{runner || t('SourceFix.reviewEmpty')}</dd>
        <dt>{t('SourceFix.reviewDetails')}</dt>
        <dd><pre className="source-fix-approval-text">{shownText(task.details) || t('SourceFix.reviewEmpty')}</pre></dd>
      </dl>
    </section>
  )
}

function TaskDetailBody({ task }: { task: Task }) {
  const tasks = useCore((s) => s.tasks)
  const awaitingStart = useAwaitingStart(task.sourceInvestigationConversationId ?? null)
  // Written by an analysis and up for the user's go-ahead to start: shown read only, as the store
  // has it now, since the editors keep what they opened with.
  const reviewing = awaitingStart || (!!task.sourceInvestigationConversationId && task.status === 'pending')
  // Text core has not confirmed yet wins over core's copy, so a failed save stays on screen.
  const title = useDraft(unsavedTaskText(task.id, 'title') ?? task.title, (next) => {
    if (next.trim()) {
      saveTaskText(task.id, 'title', next.trim())
    }
  })
  const dependents = Object.values(tasks).filter((other) => other.dependsOn.includes(task.id))
  const images = useImageAdder(task.id)

  return (
    <section className="detail task-detail" aria-label={t('NewTaskDialog.taskDetails')} {...images.handlers}>
      <header className="detail-header">
        <BoardCrumb />
        <span className="muted mono">{shortTaskId(task.id)}</span>
        <TaskAlerts task={task} />
        <SourceLink source={task.source} />
        {task.plugin && <PluginOriginPill pluginId={task.plugin} />}
        <PluginBadges kind="task" id={task.id} />
        <SaveIndicator taskId={task.id} />
        <TaskToolbar task={task} view="detail" />
      </header>

      <div className="task-detail-layout">
        <div className="task-detail-heading">
          {reviewing
            ? <h2 className="title-input source-fix-approval-text">{shownText(task.title)}</h2>
            : <input className="input title-input" {...title} maxLength={200} aria-label={t('ConversationList.title')} />}
          <Lineage task={task} tasks={tasks} />
          <div className="task-detail-actions">
            <TaskSteps task={task} labelled />
            {!task.conversationId && task.sourceInvestigationConversationId && (
              <button type="button" className="button" onClick={() => selectConversation(task.sourceInvestigationConversationId ?? null)}>
                {t('SourceInboxView.viewConversation')}
              </button>
            )}
          </div>
          {/* The automatic run's go-ahead, given here only: with or without its chat, the source connected or not. */}
          {task.sourceInvestigationConversationId && <ConversationSourceFix id={task.sourceInvestigationConversationId} showTaskLink={false} approvable />}
        </div>

        <aside className="task-detail-side" aria-label={t('TaskDetail.taskProperties')}>
          <div className="task-props">
            <TaskStatusMenu task={task} />
          </div>
          <dl className="props">
            <dt>{t('ChatMentionMenu.project')}</dt>
            <dd>
              <ProjectPicker
                projects={task.repos}
                locked={checkEditProjects(task) !== null}
                primaryLocked={checkChangePrimary(task) !== null}
                onChange={(repos) => void updateTask(task.id, { repos })}
              />
            </dd>
            <TaskStarts task={task} />
            <dt>{t('TaskDetail.dependencies')}</dt>
            <dd>
              <DependencyPicker
                taskId={task.id}
                dependsOn={task.dependsOn}
                onChange={(dependsOn) => void updateTask(task.id, { dependsOn })}
              />
              <TaskAutoRun task={task} />
            </dd>
            <dt>{t('FileMarkdown.image')}</dt>
            <dd>
              <TaskImages task={task} uploading={images.uploading} onAddFiles={(files) => void images.add(files)} />
            </dd>
            {dependents.length > 0 && (
              <>
                <dt>{t('TaskDetail.dependents')}</dt>
                <dd>
                  <TaskDependents dependents={dependents} />
                </dd>
              </>
            )}
          </dl>
          <p className="task-detail-created">{tr('TaskDetail.created', { value1: dayAndTime(task.createdAt) })}</p>
        </aside>

        <div className="task-detail-main">
          {/* Not yet started from an analysis, or waiting on the go-ahead to start: what its agent would read is up for the user's go-ahead. */}
          {reviewing && <TaskReview task={task} />}
          <SourceSnapshotCard task={task} reviewing={reviewing} />
          <TaskChannelSourceCard taskId={task.id} status={task.status} source={task.channelSource} />
          {task.source && <SourceUpdatesPanel target={{ kind: 'task', id: task.id }} />}
          {task.source && <SourceWritebackPanel target={{ kind: 'task', id: task.id }} />}
          <TaskPlanCard task={task} />

          {!reviewing && (
            <MarkdownEditor
              className="task-detail-details"
              value={unsavedTaskText(task.id, 'details') ?? task.details}
              onSave={(next) => saveTaskText(task.id, 'details', next)}
              label={t('NewTaskDialog.taskDetails')}
              hint={t('TaskDetail.goalContextAcceptanceCriteriaImportantFilesMarkdownSupported')}
            />
          )}
        </div>
      </div>
    </section>
  )
}
