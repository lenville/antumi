import { Fragment, createElement, isValidElement, type ReactNode } from 'react'
import { create } from 'zustand'
import { translatedText, translationFor, type UiLocale } from '@antumi/protocol'
import en from '../../shared/locales/en.json'
import zhCN from '../../shared/locales/zh-CN.json'
import type { FormatXMLElementFn } from 'intl-messageformat'
import { fallbackChain, MessageFormatter, type MessageCatalog } from '../../shared/message-format'
import type { MessageTag, MessageValues, NoValues, TaggedKey } from '../../shared/message-values'
import { contentLocale, offeredLanguage, type LanguagePreference } from '../../shared/ui-languages'

export type MessageKey = keyof MessageValues
// Rich text (with <link>…</link> and the like) has no plain-string form: tr() shows it.
export type TextKey = Exclude<MessageKey, TaggedKey>
type Args<K extends MessageKey> = MessageValues[K] extends NoValues ? [values?: NoValues] : [values: MessageValues[K]]
type RichValues<V> = { [P in keyof V]: V[P] extends MessageTag ? (children: ReactNode) => ReactNode : V[P] }
type RichArgs<K extends MessageKey> = MessageValues[K] extends NoValues ? [values?: NoValues] : [values: RichValues<MessageValues[K]>]

const messages = new MessageFormatter()
messages.add('en', en)
messages.add('zh-CN', zhCN)

// Any other language is its own chunk, fetched the first time it is chosen.
const LOADERS = new Map(Object.entries(import.meta.glob<MessageCatalog>(
  ['../../shared/locales/*.json', '!../../shared/locales/en.json', '!../../shared/locales/zh-CN.json'],
  { import: 'default' }
)).map(([path, load]) => [path.slice(path.lastIndexOf('/') + 1, -'.json'.length), load]))

// A catalog that does not ship, loaded the way a shipped one is: tests use it for a fixture, so they
// never depend on a real translation's wording. It replaces a shipped file of the same language.
export function addCatalog(language: string, load: () => Promise<MessageCatalog>): void {
  LOADERS.set(language, load)
}

// `language` is the interface language (any catalog, e.g. pt-BR); `locale` is what text from outside
// the catalog is shown in, which has only Chinese and English. Node-based tests and headless
// imports do not have a desktop language preference.
export const useLocale = create<{ language: string; locale: UiLocale }>()(() => ({ language: 'zh-CN', locale: 'zh-CN' }))
export const getLocale = (): UiLocale => useLocale.getState().locale
export const getLanguage = (): string => useLocale.getState().language

// Text from outside the catalog (pets, agent descriptors, the plugin market's index) has only Chinese and
// English: a Chinese interface reads the Chinese, every other language the English.
export function contentText<T>(text: { zh: T; en: T }): T {
  return getLocale() === 'zh-CN' ? text.zh : text.en
}

// Text a plugin or source declares may come in any language (protocol's translationChain): the
// interface language's own, its base language's, then English; else, or in a Chinese interface,
// the original. translated() takes the value whose fields it overlays, translation() the
// translations alone.
export function translated<T extends { translations?: Readonly<Record<string, object | undefined>> }>(value: T): T {
  return translatedText(value, getLanguage())
}
export function translation<T extends object>(translations: Readonly<Record<string, T | undefined>> | undefined): T | undefined {
  return translationFor(translations, getLanguage())
}

function apply(language: string): void {
  if (getLanguage() !== language) useLocale.setState({ language, locale: contentLocale(language) })
}

let latest = 0
let switching: Promise<void> = Promise.resolve()

// Switches only once every file in the language's fallback chain is loaded, so a window never shows
// keys or a mix while a file is on its way; a bundled language switches before this returns.
export function setLanguage(language: string): Promise<void> {
  const request = ++latest
  const missing = fallbackChain(language).filter((each) => !messages.has(each) && LOADERS.has(each))
  if (missing.length === 0) {
    apply(language)
    switching = Promise.resolve()
    return switching
  }
  switching = Promise.all(missing.map(async (each) => {
    const load = LOADERS.get(each)
    if (load) messages.add(each, await load())
  })).catch(() => {
    // A chunk that fails to load leaves its texts to the rest of the chain (English at the end).
  }).then(() => {
    if (request === latest) apply(language)
  })
  return switching
}

// Bundled languages switch synchronously; tests and headless code use this.
export function setLocale(locale: UiLocale): void {
  void setLanguage(locale)
}

// Settles once the language last asked for is showing; the first render waits for it.
export const languageReady = (): Promise<void> => switching

export function startLanguage(preference: LanguagePreference): Promise<void> {
  const language = preference === 'system' ? offeredLanguage(navigator.languages[0]) : preference
  const announce = () => {
    document.documentElement.lang = getLanguage()
    void window.antumi?.setLanguage?.(getLanguage()).catch(() => {})
  }
  const done = setLanguage(language)
  if (getLanguage() !== language) return done.then(announce)
  announce()
  return done
}

type Prepared<T> = string | number | T | FormatXMLElementFn<T>
function parts<K extends MessageKey, T>(key: K, values: Readonly<Record<string, unknown>> | undefined, value: (raw: unknown) => Prepared<T>): Array<string | T> {
  if (!values) return messages.parts<T>(getLanguage(), key)
  const prepared: Record<string, Prepared<T>> = {}
  for (const [name, raw] of Object.entries(values)) prepared[name] = value(raw)
  return messages.parts<T>(getLanguage(), key, prepared)
}

// Values are passed separately, so user content containing braces is never read as a message.
export function t<K extends TextKey>(key: K, ...[values]: Args<K>): string {
  return parts(key, values, plain).join('')
}
function plain(value: unknown): string | number {
  return typeof value === 'number' ? value : String(value ?? '')
}

// Inline elements stay React nodes, so translation never parses content as HTML. A tag in the text
// (<link>…</link>) goes to the function of that name, which wraps its formatted children.
export function tr<K extends MessageKey>(key: K, ...[values]: RichArgs<K>): ReactNode {
  return keyed(parts<K, ReactNode>(key, values, rich))
}
function keyed(nodes: readonly ReactNode[]): ReactNode[] {
  return nodes.map((node, index) =>
    typeof node === 'string' || typeof node === 'number' || typeof node === 'boolean' || node === null || node === undefined ? node : createElement(Fragment, { key: index }, node))
}
function rich(value: unknown): Prepared<ReactNode> {
  if (typeof value === 'number' || typeof value === 'string') return value
  if (typeof value === 'function') return (children: ReactNode[]) => reactValue(value(keyed(children)))
  return reactValue(value)
}
function reactValue(value: unknown): ReactNode {
  if (value === null || value === undefined || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return value
  if (isValidElement(value)) return value
  if (Array.isArray(value)) return value.map(reactValue)
  return String(value)
}

// Presentation tables keep a stable identity, with one cached value for the selected language.
// This avoids freezing translated labels at module load or rebuilding arrays on every access.
export function localized<T extends object>(factory: () => T): T {
  let language = getLanguage()
  let value = factory()
  const read = (): T => {
    if (getLanguage() !== language) {
      language = getLanguage()
      value = factory()
    }
    return value
  }
  return new Proxy(value, { get: (_target, key) => Reflect.get(read(), key), getOwnPropertyDescriptor: (_target, key) => Object.getOwnPropertyDescriptor(read(), key) })
}

// Search matches the interface language and English, the source: built once per language.
let searchIndex: { language: string; text: Map<string, string> } | undefined
export function messageSearchText(text: string): string {
  const language = getLanguage()
  if (searchIndex?.language !== language) searchIndex = { language, text: searchTexts(language) }
  return searchIndex.text.get(text) ?? text
}
function searchTexts(language: string): Map<string, string> {
  const index = new Map<string, string>()
  for (const [namespace, texts] of Object.entries(en)) {
    for (const [rest, source] of Object.entries(texts)) {
      const shown = messages.lookup(language, `${namespace}.${rest}`)?.text ?? source
      const both = shown === source ? source : `${shown} ${source}`
      index.set(shown, both)
      index.set(source, both)
    }
  }
  return index
}
