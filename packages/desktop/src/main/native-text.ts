/// <reference types="vite/types/importMeta.d.ts" />
import { Native as en } from '../shared/locales/en.json'
import { Native as zhCN } from '../shared/locales/zh-CN.json'
import { MessageFormatter, fallbackChain } from '../shared/message-format'
import type { MessageValues, NoValues } from '../shared/message-values'

// Main's words (menus, tray, dialogs) are the catalog's Native namespace. Importing it by name lets
// the bundler leave the renderer's other namespaces out of main.
export type NativeKey = Extract<keyof MessageValues, `Native.${string}`>
// A key that takes no values, as a menu label is.
export type NativeLabel = { [K in NativeKey]: MessageValues[K] extends NoValues ? K : never }[NativeKey]
export type NativeArgs<K extends NativeKey> = MessageValues[K] extends NoValues ? [values?: NoValues] : [values: MessageValues[K]]

const messages = new MessageFormatter()
messages.add('en', { Native: en })
messages.add('zh-CN', { Native: zhCN })

// Other languages: each a chunk holding only their Native namespace, loaded when chosen.
const LOADERS = new Map(Object.entries(import.meta.glob<Readonly<Record<string, string>>>(
  ['../shared/locales/*.json', '!../shared/locales/en.json', '!../shared/locales/zh-CN.json'],
  { import: 'Native' }
)).map(([path, load]) => [path.slice(path.lastIndexOf('/') + 1, -'.json'.length), load]))

// A Native part that does not ship, loaded the way a shipped one is: tests use it for a fixture.
export function addNativeText(language: string, load: () => Promise<Readonly<Record<string, string>>>): void {
  LOADERS.set(language, load)
}

export function hasNativeText(language: string): boolean {
  return messages.has(language) || LOADERS.has(language)
}

// Resolves once every file in the language's fallback chain is in, so menus rebuild in one go.
export async function loadNativeText(language: string): Promise<void> {
  await Promise.all(fallbackChain(language).map(async (each) => {
    const load = LOADERS.get(each)
    if (!messages.has(each) && load) messages.add(each, { Native: await load() })
  }))
}

export function nativeText<K extends NativeKey>(language: string, key: K, ...[values]: NativeArgs<K>): string {
  const shown = values && Object.fromEntries(Object.entries(values).map(([name, value]) => [name, typeof value === 'number' ? value : String(value ?? '')]))
  return messages.parts(language, key, shown).join('')
}
