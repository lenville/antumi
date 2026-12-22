import { t } from './i18n'

// Punctuation that joins interface text belongs to the language: the full-width marks of Chinese
// are wrong in English, so what glues a value to a label, a note or a clause comes from the catalog.

export const labelValue = (label: string, value: string): string => t('labels.labelValue', { label, value })

// A note after some text; English sets it off with a space, Chinese does not.
export const parenthesized = (text: string): string => t('labels.parenthesized', { text })

export const colon = (): string => t('labels.colon')

export const joinClauses = (clauses: readonly (string | false | null)[]): string => clauses.filter(Boolean).join(t('labels.clauseSeparator'))

export const joinSemicolons = (parts: readonly string[]): string => parts.join(t('labels.semicolonSeparator'))
