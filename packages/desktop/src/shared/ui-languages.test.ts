import { describe, expect, it } from 'vitest'
import { LanguagePreference, OFFERED_LANGUAGES, languagePreferenceOf, nativeLanguageName, offeredLanguage } from './ui-languages'

// Builds that offer two languages and three, whatever this one ships.
const OLDER = ['zh-CN', 'en'] as const
const NEWER = ['zh-CN', 'en', 'pt-BR'] as const

describe('interface language preference', () => {
  it('stores following the system or any offered language', () => {
    for (const value of ['system', ...OFFERED_LANGUAGES]) expect(LanguagePreference.catch('system').parse(value)).toBe(value)
    expect(languagePreferenceOf(NEWER).catch('system').parse('pt-BR')).toBe('pt-BR')
  })

  it('reads a language this build does not offer, or no valid value, as following the system', () => {
    // A newer desktop saved pt-BR; an older one reads it as following the system.
    expect(languagePreferenceOf(OLDER).catch('system').parse('pt-BR')).toBe('system')
    for (const value of [undefined, null, 'tlh', 'ZH-cn', 7]) expect(LanguagePreference.catch('system').parse(value)).toBe('system')
  })

  it('keeps what an older desktop saved', () => {
    for (const value of ['system', 'zh-CN', 'en']) expect(languagePreferenceOf(NEWER).catch('system').parse(value)).toBe(value)
  })
})

describe('language names', () => {
  it('names Chinese and English as the setting always has', () => {
    expect(nativeLanguageName('zh-CN')).toBe('简体中文')
    expect(nativeLanguageName('en')).toBe('English')
  })

  it('names any other language in itself, starting with a capital', () => {
    expect(nativeLanguageName('pt-BR')).toBe('Português (Brasil)')
    expect(nativeLanguageName('ja')).toBe('日本語')
  })
})

describe('system language', () => {
  it('maps to an offered language: same tag, then same base language, else English', () => {
    for (const tag of ['zh', 'zh-CN', 'zh-TW']) expect(offeredLanguage(tag)).toBe('zh-CN')
    for (const tag of ['en-GB', 'pt-BR', 'tlh', undefined]) expect(offeredLanguage(tag, OLDER)).toBe('en')
    for (const tag of ['pt', 'pt-BR', 'pt-PT']) expect(offeredLanguage(tag, NEWER)).toBe('pt-BR')
  })
})
