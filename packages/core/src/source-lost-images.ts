// What a snapshot's text ends with when some of the issue's images could not be stored. It is this
// home's word, not the issue's, so a comparison of what an issue says leaves it out.
export function lostImagesNote(lost: number): string {
  return lost > 0 ? `\n\n（还有 ${lost} 张图片没能保存）` : ''
}

export function withoutLostImagesNote(markdown: string): string {
  return markdown.replace(/\n\n（还有 \d+ 张图片没能保存）$/, '')
}
