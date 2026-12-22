import { z } from 'zod'
import type { UiLocale } from '@antumi/protocol'

// The languages the interface offers, in the order the language setting lists them. A file in
// locales/ that is not here is a translation in progress: it may be partial, is never offered, and
// tests check only the keys it has.
export const OFFERED_LANGUAGES = ['zh-CN', 'en'] as const

// The interface language setting: follow the system, or one offered language. Only the desktop
// reads it (it never reaches core or a phone), so it grows with OFFERED_LANGUAGES. A tag a build
// does not offer, saved by a newer one, is read as following the system (preferences.ts).
export function languagePreferenceOf<const T extends readonly string[]>(offered: T) {
  return z.enum(['system', ...offered] as const)
}
export const LanguagePreference = languagePreferenceOf(OFFERED_LANGUAGES)
export type LanguagePreference = z.infer<typeof LanguagePreference>

// Each language named in itself. Intl calls zh-CN 中文（中国） rather than 简体中文, so the names
// people know are written out; Intl names the rest.
const NATIVE_NAMES = new Map([['zh-CN', '简体中文'], ['en', 'English']])

export function nativeLanguageName(tag: string): string {
  const known = NATIVE_NAMES.get(tag)
  if (known) return known
  const name = new Intl.DisplayNames([tag], { type: 'language' }).of(tag) ?? tag
  // Portuguese, French and others write a language's name in lower case mid-sentence.
  return name.charAt(0).toLocaleUpperCase(tag) + name.slice(1)
}

const base = (tag: string) => tag.split('-')[0]?.toLowerCase()

// The offered language for a system language: the same tag, else the same base language
// (zh-TW reads zh-CN, as it always has; pt reads pt-BR once that is offered), else English.
export function offeredLanguage(tag: string | undefined, offered: readonly string[] = OFFERED_LANGUAGES): string {
  if (!tag) return 'en'
  return offered.find((each) => each.toLowerCase() === tag.toLowerCase())
    ?? offered.find((each) => base(each) === base(tag))
    ?? 'en'
}

// Text outside the catalog (pets, agent descriptors) comes in Chinese and English
// only: a Chinese interface reads the Chinese, every other language the English.
export function contentLocale(language: string): UiLocale {
  return base(language) === 'zh' ? 'zh-CN' : 'en'
}
