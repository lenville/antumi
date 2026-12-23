import { createHash } from 'node:crypto'
import { MAX_SNAPSHOT_LENGTH, type SourceSnapshot } from '@antumi/protocol'

// What a snapshot's text ends with when some of the issue's images could not be stored. It is this
// home's word, not the issue's, so a comparison of what an issue says leaves it out.
export function lostImagesNote(lost: number): string {
  return lost > 0 ? `\n\n（还有 ${lost} 张图片没能保存）` : ''
}

type Kept = Pick<SourceSnapshot, 'markdown' | 'lostImages' | 'textDigest'>

export const textDigest = (text: string): string => createHash('sha256').update(text.trim()).digest('hex')

// What the issue itself says of a snapshot's text. Anyone may type the note, so it is taken off only
// where images were lost, or, of a snapshot from before those were counted, wherever it stands.
function issueText({ markdown, lostImages }: Kept): string {
  if (lostImages === undefined) return markdown.replace(/\n\n（还有 \d+ 张图片没能保存）$/, '')
  const note = lostImagesNote(lostImages)
  return note && markdown.endsWith(note) ? markdown.slice(0, -note.length) : markdown
}

// All the issue said, by digest; null where a snapshot at the limit was kept before that was.
const saidInFull = (kept: Kept): string | null => kept.textDigest ?? (kept.markdown.length < MAX_SNAPSHOT_LENGTH ? textDigest(issueText(kept)) : null)

// Whether two snapshots have the issue saying the same: by all it said, where both have that. Else
// by what they kept of it. The note takes its room from a text at the
// limit, so of one that ends short for it only what it kept is compared, as it stands, and only with
// a text as long.
export function sameIssueText(left: Kept, right: Kept): boolean {
  const [all, whole] = [saidInFull(left), saidInFull(right)]
  if (all !== null && whole !== null) return all === whole
  const [one, other] = [issueText(left), issueText(right)]
  const cut = (kept: Kept, text: string) => text !== kept.markdown && kept.markdown.length >= MAX_SNAPSHOT_LENGTH
  const long = Math.min(one.length, other.length) >= MAX_SNAPSHOT_LENGTH - lostImagesNote(1_000_000).length
  return one.trim() === other.trim() || (long && ((cut(left, one) && other.startsWith(one)) || (cut(right, other) && one.startsWith(other))))
}
