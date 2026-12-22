import { invisibleShown } from '@antumi/protocol'
import { t } from '../i18n'

// Text anyone may have written, for a reader deciding what an agent gets: what would not show in it
// shown by its code point (direction marks, zero-width and tag characters a model reads all the
// same), and runs of blank lines and of white space folded, as either could push what follows out
// of sight.
export function shownText(text: string): string {
  return invisibleShown(text)
    .replace(/\n(?:[^\S\n]*\n){2,}/g, (run) => `\n⟦${t('SourceFix.blankLines', { count: run.split('\n').length - 2 })}⟧\n`)
    .replace(/[^\S\n]{20,}/g, (run) => `⟦${t('SourceFix.blankRun', { count: run.length })}⟧`)
}

// A name the package gives something, in a list: as shownText has it, and no longer than a manifest
// lets the untranslated ones be, so that none pushes the rest out of sight.
const NAME_SHOWN = 64
export function shownName(name: string): string {
  return name.length > NAME_SHOWN ? `${shownText(name.slice(0, NAME_SHOWN))}…` : shownText(name)
}
