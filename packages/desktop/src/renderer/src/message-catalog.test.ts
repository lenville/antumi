import { readdirSync, readFileSync } from 'node:fs'
import { IntlMessageFormat } from 'intl-messageformat'
import { describe, expect, it } from 'vitest'
import { catalogEntries, MESSAGE_TAGS, messageArguments, messageValuesSource, pluralCategories, requiredPluralCategories, unquotedAngles, type Catalog } from '../../shared/message-arguments'
import { OFFERED_LANGUAGES } from '../../shared/ui-languages'

const shared = new URL('../../shared/', import.meta.url)
const locales = new URL('locales/', shared)
const read = (file: string, folder = locales): Catalog => JSON.parse(readFileSync(new URL(file, folder), 'utf8'))
const catalogs = (folder: URL) => readdirSync(folder).filter((file) => file.endsWith('.json')).map((file) => [file.slice(0, -'.json'.length), new Map(catalogEntries(read(file, folder)))] as const)
const LOCALES = new Map(catalogs(locales))
// Test fixtures never ship, but are held to the same rules as a translation in progress.
const CHECKED = [...LOCALES, ...catalogs(new URL('../../fixtures/locales/', import.meta.url))]
const EN = LOCALES.get('en') ?? new Map<string, string>()
const names = (text: string) => [...messageArguments(text).keys()].sort()
const offered = (locale: string) => OFFERED_LANGUAGES.some((each) => each === locale)

describe('message catalog', () => {
  it('is generated into message-values.ts from the current English text', () => {
    expect(readFileSync(new URL('message-values.ts', shared), 'utf8')).toBe(messageValuesSource(read('en.json')))
  })

  it('has non-empty English source text with no Chinese in it', () => {
    expect(EN.size).toBeGreaterThan(7000)
    for (const [key, text] of EN) {
      expect(text.trim().length, key).toBeGreaterThan(0)
      expect(text, key).not.toMatch(/\p{Script=Han}/u)
    }
  })

  it('gives every offered language exactly the English keys; one in progress only some of them', () => {
    for (const locale of OFFERED_LANGUAGES) expect(LOCALES.has(locale), locale).toBe(true)
    for (const [locale, messages] of CHECKED) expect([...messages.keys()].filter((key) => !EN.has(key)), locale).toEqual([])
    for (const [locale, messages] of LOCALES) {
      if (offered(locale)) expect([...EN.keys()].filter((key) => !messages.has(key)), locale).toEqual([])
    }
  })

  it('keeps every message valid ICU with the English placeholders, and covers its plural forms', () => {
    for (const [locale, messages] of CHECKED) {
      const categories = requiredPluralCategories(locale)
      for (const [key, text] of messages) {
        const where = `${locale} ${key}`
        expect(text.trim().length, where).toBeGreaterThan(0)
        expect(() => new IntlMessageFormat(text, locale), where).not.toThrow()
        expect(names(text), where).toEqual(names(EN.get(key) ?? ''))
        for (const [argument, covered] of pluralCategories(text)) {
          expect(categories.filter((category) => !covered.has(category)), `${where} {${argument}}`).toEqual([])
        }
      }
    }
  })

  it('asks for the plural forms whole numbers take, not the million-only many', () => {
    expect([...requiredPluralCategories('en')].sort()).toEqual(['one', 'other'])
    expect([...requiredPluralCategories('zh-CN')].sort()).toEqual(['other'])
    expect([...requiredPluralCategories('pt-BR')].sort()).toEqual(['one', 'other'])
    expect([...requiredPluralCategories('fr')].sort()).toEqual(['one', 'other'])
    expect([...requiredPluralCategories('ru')].sort()).toEqual(['few', 'many', 'one', 'other'])
    expect([...requiredPluralCategories('ar')].sort()).toEqual(['few', 'many', 'one', 'other', 'two', 'zero'])
  })

  it("has no ASCII apostrophe before a brace, which ICU reads as quoting: l'{name} shows l{name}", () => {
    for (const [locale, messages] of CHECKED) {
      for (const [key, text] of messages) expect(text, `${locale} ${key}`).not.toMatch(/'[{}]/)
    }
  })

  it('uses only known tags, and quotes any other angle bracket', () => {
    for (const [locale, messages] of CHECKED) {
      for (const [key, text] of messages) {
        const where = `${locale} ${key}`
        expect(unquotedAngles(text), where).toEqual([])
        const tags = [...messageArguments(text)].filter(([, kind]) => kind === 'tag').map(([name]) => name)
        expect(tags.filter((tag) => !MESSAGE_TAGS.some((known) => known === tag)), where).toEqual([])
      }
    }
    expect(unquotedAngles('press <Enter> to send')).toEqual(['<Enter> to send'])
    expect(unquotedAngles("press '<Enter>' to send, a < b, <link>more</link>")).toEqual([])
  })

  it('returns text with no ICU syntax unchanged, which is why it skips compiling', () => {
    for (const [locale, messages] of CHECKED) {
      for (const [key, text] of messages) {
        if (/[{<]|''/.test(text)) continue
        expect(new IntlMessageFormat(text, locale).format(), `${locale} ${key}`).toBe(text)
      }
    }
  })
})
