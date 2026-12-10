import { t, tr } from '../i18n'
import { useState } from 'react'
import type { Task } from '@antumi/protocol'
import { perform } from '../core-store'
import { dayAndTime } from '../labels'
import { ChevronDownIcon, RefreshIcon } from './icons'
import { ImageStrip } from './ImageStrip'
import { ImageViewer } from './ImageViewer'
import { MarkdownEditor } from './MarkdownEditor'
import { shownText } from './shown-text'

const ignore = () => {}

// The issue as the tracker had it, read-only: the plan belongs in the details below, and agents
// get this text only as untrusted reference data.
// reviewing: the user is to decide whether an agent with all its rights starts from it: open, and
// shown as written, nothing of it hidden behind Markdown or pushed out of sight.
export function SourceSnapshotCard({ task, reviewing = false }: { task: Task; reviewing?: boolean }) {
  const { source, sourceSnapshot: snapshot } = task
  // Open while there is no plan yet: then the issue is all there is to read.
  const [shown, setOpen] = useState(task.details.trim() === '')
  const open = shown || reviewing
  const [busy, setBusy] = useState(false)
  const [viewing, setViewing] = useState<number | null>(null)
  if (!source || !snapshot) {
    return null
  }
  // The issue's comments copied in with it: part of what the agent reads, so shown with the issue.
  const comments = snapshot.commentState?.comments ?? []
  const resync = async () => {
    setBusy(true)
    await perform((rpc) => rpc.call('sources.resync', { taskId: task.id }))
    setBusy(false)
  }
  return (
    <section className="snapshot" data-open={open || undefined} aria-label={t('SourceSnapshotCard.original', { value1: source.name })}>
      <header className="snapshot-header">
        <button type="button" className="snapshot-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>{tr('SourceSnapshotCard.original_1826', { value1: <ChevronDownIcon />, value2: source.name })}</button>
        <span className="muted">{tr('SourceSnapshotCard.fetched', { value1: dayAndTime(snapshot.fetchedAt) })}</span>
        <button
          type="button"
          className="tool-button snapshot-resync"
          aria-label={t('SourceSnapshotCard.fetchAgain')}
          data-tooltip={t('SourceSnapshotCard.fetchAgain')}
          aria-busy={busy || undefined}
          disabled={busy}
          onClick={() => void resync()}
        >
          <RefreshIcon />
        </button>
      </header>
      {open && reviewing && <p className="snapshot-comment-body source-fix-approval-text">{shownText(snapshot.markdown) || t('SourceSnapshotCard.originalContentIsEmpty')}</p>}
      {open && !reviewing && (
        <MarkdownEditor
          key={snapshot.fetchedAt}
          value={snapshot.markdown || t('SourceSnapshotCard.originalContentIsEmpty')}
          onSave={ignore}
          label={t('SourceSnapshotCard.original_1830', { value1: source.name, value2: source.key })}
          hint=""
          readOnly
        />
      )}
      {open && snapshot.images.length > 0 && (
        <div className="snapshot-images">
          <span className="muted">{tr('SourceSnapshotCard.imagesFromProvidedAsReferenceLikeTheOriginal', { value1: source.name, value2: snapshot.images.length })}</span>
          <ImageStrip images={snapshot.images} onOpen={setViewing} />
        </div>
      )}
      {open && comments.length > 0 && (
        <div className="snapshot-comments">
          <span className="muted">{t('SourceSnapshotCard.comments', { count: comments.length })}</span>
          {comments.map((comment) => (
            <article key={comment.id} className="snapshot-comment">
              <span className="muted">{reviewing ? shownText(comment.author) : comment.author} · {dayAndTime(comment.updatedAt ?? comment.createdAt)}
                {(comment.images?.length ?? 0) > 0 && ` · ${t('SourceSnapshotCard.commentImages', { count: comment.images!.length })}`}</span>
              <p className={`snapshot-comment-body${reviewing ? ' source-fix-approval-text' : ''}`}>{reviewing ? shownText(comment.markdown) : comment.markdown}</p>
            </article>
          ))}
        </div>
      )}
      {viewing !== null && snapshot.images.length > 0 && (
        <ImageViewer
          images={snapshot.images}
          index={Math.min(viewing, snapshot.images.length - 1)}
          note={t('SourceSnapshotCard.from', { value1: source.name })}
          onIndex={setViewing}
          onClose={() => setViewing(null)}
        />
      )}
    </section>
  )
}
