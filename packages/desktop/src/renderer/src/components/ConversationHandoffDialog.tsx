import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { AgentKind, RpcError, type Conversation, type RpcConnection, type RpcParams, type Routine } from '@antumi/protocol'
import { t } from '../i18n'
import { reasonText } from '../labels'
import { perform, selectTask, useCore } from '../core-store'
import { useChat } from '../chat-state'
import { isShortcut, useShortcutLabel } from '../keyboard-shortcuts'
import { Segmented } from './SettingsControls'
import { HandoffTargetPicker, handoffIsTeam, HANDOFF_START_OPTIONS, PROFILE, SQUAD } from './HandoffTargetPicker'

// As long a part of the run's reply as a routine's own handoff keeps (routine-service RESULT_CHARS).
const RESULT_CHARS = 4000

// The run's result the task's details carry: the conversation's latest reply.
export function lastReplyText(conversationId: string): string {
  const items = useChat.getState()[conversationId]?.items ?? []
  for (let index = items.length - 1; index >= 0; index--) {
    const item = items[index]!
    if (item.kind === 'assistant' && item.text.trim() !== '') return item.text.slice(0, RESULT_CHARS)
  }
  return ''
}

export type ConversationHandoff = {
  // The routine the conversation ran for, which names the task and its footnote.
  title: string
  instruction: string
  result: string
  repos: readonly string[]
  // The picked target as the picker names it: a bare agent, `profile:<id>` or `squad:<id>`.
  target: string
  autoStart: boolean
}

// Hands a conversation's result on as a task, as a routine's own handoff would: the reply above the
// instruction, in the conversation's projects. Once the task is made, a team leaves it pending and
// the rest may start at once in the unattended mode. Resolves the task's id, or null when core
// refused (perform shows why).
export async function handoffFromConversation(rpc: Pick<RpcConnection, 'call'>, handoff: ConversationHandoff): Promise<string | null> {
  const bare = AgentKind.safeParse(handoff.target)
  const named = handoff.target.startsWith(PROFILE)
    ? { profileId: handoff.target.slice(PROFILE.length) }
    : handoffIsTeam(handoff.target)
      ? { squadId: handoff.target.slice(SQUAD.length) }
      : bare.success
        ? { agent: bare.data }
        : null
  if (!named) return null
  // TaskTitle caps a task title at 200 chars and a routine title can be that long on its own, so
  // cut the name to keep the handoff suffix — a long-titled routine still hands off, not refused.
  const suffix = t('ConversationHandoff.taskTitle', { title: '' })
  const name = handoff.title.length > 200 - suffix.length ? handoff.title.slice(0, 200 - suffix.length) : handoff.title
  const fields: RpcParams<'tasks.create'> = {
    title: t('ConversationHandoff.taskTitle', { title: name }),
    details: [handoff.instruction.trim(), handoff.result, t('ConversationHandoff.sourceNote', { title: handoff.title })]
      .filter((part) => part !== '').join('\n\n'),
    repos: [...handoff.repos],
    ...named
  }
  const task = await rpc.call('tasks.create', fields)
  if (!handoffIsTeam(handoff.target) && handoff.autoStart) {
    try {
      // Started as a routine's own handoff starts its task: core gives it the mode runs nobody
      // watches go in, and holds a saved agent to the mode the user keeps it in.
      await rpc.call('tasks.start', { id: task.id, unattended: true })
    } catch (error) {
      // The task is already made. Keep it (pending) and say why it did not start, rather than lose
      // its id: losing it leaves this dialog open, and submitting again would create a second task.
      useCore.setState({
        error: error instanceof RpcError && error.reason ? reasonText(error.reason, error.message) : error instanceof Error ? error.message : String(error)
      })
    }
  }
  return task.id
}

// What becomes of a run being looked at: its result goes on as a task to a named agent, saved agent
// or team, started at once or kept for the user — the routine editor's handoff, by the user's hand.
export function ConversationHandoffDialog({ conversation, routine, onClose }: {
  conversation: Pick<Conversation, 'id' | 'projectPaths'>
  routine: Pick<Routine, 'id' | 'title'>
  onClose: () => void
}) {
  const ids = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const submitKey = useShortcutLabel('submit-form')
  const [target, setTarget] = useState<string | null>(null)
  const [autoStart, setAutoStart] = useState(true)
  const [instruction, setInstruction] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
    return () => element?.close()
    // Once, on opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const team = handoffIsTeam(target)
  const hasProjects = conversation.projectPaths.length > 0
  const canSubmit = target !== null && hasProjects && !busy

  async function submit() {
    if (!canSubmit || busy || target === null) return
    setBusy(true)
    const created = await perform((rpc) => handoffFromConversation(rpc, {
      title: routine.title,
      instruction,
      result: lastReplyText(conversation.id),
      repos: conversation.projectPaths,
      target,
      autoStart
    }))
    setBusy(false)
    if (!created) return
    onClose()
    selectTask(created)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (!event.repeat && isShortcut('submit-form', event.nativeEvent)) {
      event.preventDefault()
      void submit()
    }
  }

  return (
    <dialog
      ref={dialog}
      className="modal routine-editor"
      aria-labelledby={`${ids}-heading`}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onKeyDown={onKeyDown}
      onClick={(event) => { if (event.target === dialog.current) onClose() }}
    >
      <div className="modal-body">
        <header className="modal-header">
          <h2 id={`${ids}-heading`}>{t('ConversationHandoff.handoff')}</h2>
          <button type="button" className="icon-button modal-close" aria-label={t('BackdropPicker.close')} onClick={onClose}>×</button>
        </header>

        <div className="modal-field">
          <div className="routine-editor-handoff-row">
            <HandoffTargetPicker
              value={target}
              disabled={busy}
              onChange={(value) => { setTarget(value); if (handoffIsTeam(value)) setAutoStart(false) }}
            />
            {!team && (
              <span className="routine-editor-handoff-start">
                <span className="modal-label" id={`${ids}-handoff-start`}>{t('RoutineEditor.handoffStart')}</span>
                <Segmented
                  labelId={`${ids}-handoff-start`}
                  value={autoStart ? 'start' : 'keep'}
                  options={HANDOFF_START_OPTIONS}
                  onChange={(value) => setAutoStart(value === 'start')}
                />
              </span>
            )}
          </div>
          {team && <span className="muted routine-editor-note">{t('RoutineEditor.handoffSquadNote')}</span>}
          {!hasProjects && <span className="modal-error routine-editor-note">{t('ConversationHandoff.noProjects')}</span>}
        </div>

        <label className="routine-editor-handoff-note">
          <span className="modal-label">{t('RoutineEditor.handoffInstruction')}</span>
          <textarea
            className="input"
            value={instruction}
            onChange={(event) => setInstruction(event.target.value)}
            placeholder={t('RoutineEditor.handoffInstructionHint')}
            rows={2}
            maxLength={10000}
          />
        </label>
        <span className="muted routine-editor-note">{t('ConversationHandoff.hint')}</span>

        <footer className="modal-footer">
          <button type="button" className="button" onClick={onClose}>{t('ChatCommandSettings.cancel')}</button>
          <button type="button" className="button primary modal-submit" disabled={!canSubmit} onClick={() => void submit()}>
            {t('ConversationHandoff.submit')}
            {submitKey && <kbd>{submitKey}</kbd>}
          </button>
        </footer>
      </div>
    </dialog>
  )
}