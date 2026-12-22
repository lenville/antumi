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
// limit, so of one that ends short for it only what it kept is compared.
export function sameIssueText(left: string, right: string): boolean {
  const [one, other] = [left, right].map((markdown) => {
    const text = withoutLostImagesNote(markdown)
    return { text: text.trim(), cut: text !== markdown && markdown.length >= MAX_SNAPSHOT_LENGTH }
  }) as [{ text: string; cut: boolean }, { text: string; cut: boolean }]
  return one.text === other.text || (one.cut && other.text.startsWith(one.text)) || (other.cut && one.text.startsWith(other.text))
}
