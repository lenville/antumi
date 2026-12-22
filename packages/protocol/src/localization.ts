import { z } from 'zod'
import { translationChain } from './translation-chain'

export const UiLocale = z.enum(['zh-CN', 'en'])
export type UiLocale = z.infer<typeof UiLocale>

export function isCanonicalLanguage(tag: string): boolean {
  try {
    return Intl.getCanonicalLocales(tag)[0] === tag
  } catch {
    return false
  }
}
// The interface language a client runs in, as a canonical BCP 47 tag (pt-BR): any language the
// desktop has a catalog for, where UiLocale is only the Chinese or English of Antumi's own content.
export const InterfaceLanguage = z.string().min(1).max(64).refine(isCanonicalLanguage, { message: 'A canonical BCP 47 tag, such as pt-BR' })
export type InterfaceLanguage = z.infer<typeof InterfaceLanguage>

// Text a plugin or source declares: the original (Chinese by convention), plus translations keyed
// by canonical BCP 47 tag (en, pt-BR, ja), every one optional. The cap bounds a manifest's size.
export const MAX_TRANSLATION_LANGUAGES = 16
export function translationsOf<T extends z.ZodType>(text: T) {
  return z.record(InterfaceLanguage, text).refine((languages) => Object.keys(languages).length <= MAX_TRANSLATION_LANGUAGES, { message: `At most ${MAX_TRANSLATION_LANGUAGES} languages` })
}

export const TextTranslations = translationsOf(z.object({
  label: z.string().optional(),
  hint: z.string().optional(),
  placeholder: z.string().optional(),
  error: z.string().optional(),
  message: z.string().optional()
}))
export type TextTranslations = z.infer<typeof TextTranslations>

// The translation an interface language shows, each field from the first language in its chain
// that gives it; undefined when none does, and the original stands.
export function translationFor<T extends object>(translations: Readonly<Record<string, T | undefined>> | undefined, language: string): T | undefined {
  if (!translations) return undefined
  let found: T | undefined
  for (const tag of translationChain(language).reverse()) {
    const own = Object.hasOwn(translations, tag) ? translations[tag] : undefined
    if (own) found = found ? { ...found, ...own } : own
  }
  return found
}

// The value with its text in the interface language; the original where nothing is translated.
export function translatedText<T extends { translations?: Readonly<Record<string, object | undefined>> }>(value: T, language: string): T {
  const own = translationFor(value.translations, language)
  return own ? { ...value, ...own } : value
}

// Antumi's own content (Chinese or English) for a client: its choice, else its first system language.
export function resolveUiLocale(preference: UiLocale | 'system', languages: readonly string[] = []): UiLocale {
  if (preference !== 'system') return preference
  return /^zh(?:-|$)/i.test(languages[0] ?? '') ? 'zh-CN' : 'en'
}
