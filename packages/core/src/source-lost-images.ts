import { MAX_SNAPSHOT_LENGTH } from '@antumi/protocol'

// What a snapshot's text ends with when some of the issue's images could not be stored. It is this
// home's word, not the issue's, so a comparison of what an issue says leaves it out.
export function lostImagesNote(lost: number): string {
  return lost > 0 ? `\n\n（还有 ${lost} 张图片没能保存）` : ''
}

function withoutLostImagesNote(markdown: string): string {
  return markdown.replace(/\n\n（还有 \d+ 张图片没能保存）$/, '')
}

// Whether two snapshots have the issue saying the same. The note takes its room from a text at the
// limit, so of one that ends short for it only what it kept is compared, as it stands, and only with
// a text as long: anyone may type the note and fill the room before it.
export function sameIssueText(left: string, right: string): boolean {
  const [one, other] = [withoutLostImagesNote(left), withoutLostImagesNote(right)]
  const cut = (whole: string, text: string) => text !== whole && whole.length >= MAX_SNAPSHOT_LENGTH
  const long = Math.min(one.length, other.length) >= MAX_SNAPSHOT_LENGTH - lostImagesNote(1_000_000).length
  return one.trim() === other.trim() || (long && ((cut(left, one) && other.startsWith(one)) || (cut(right, other) && one.startsWith(other))))
}
