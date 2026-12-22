import { parse, TYPE, type MessageFormatElement } from '@formatjs/icu-messageformat-parser'

// Build-time and test-time reading of the ICU catalog: what each message takes, and the type a caller
// passes for it. The app formats with intl-messageformat; this module never ships.

export type Catalog = Readonly<Record<string, Readonly<Record<string, string>>>>
export type ArgumentKind = 'number' | 'count' | 'date' | 'string' | 'value' | 'tag'

// The tags a message may wrap text in, each mapped by tr() to an element. Any other `<` is text and
// must be quoted ('<session>'), else it is a parse error or, worse, an unknown tag.
export const MESSAGE_TAGS = ['link', 'strong', 'code', 'kbd'] as const

export function catalogEntries(catalog: Catalog): Array<[key: string, text: string]> {
  return Object.entries(catalog).flatMap(([namespace, messages]) => Object.entries(messages).map(([rest, text]): [string, string] => [`${namespace}.${rest}`, text]))
}

function walk(elements: readonly MessageFormatElement[], visit: (element: MessageFormatElement) => void): void {
  for (const element of elements) {
    visit(element)
    if (element.type === TYPE.tag) walk(element.children, visit)
    if (element.type === TYPE.plural || element.type === TYPE.select) for (const option of Object.values(element.options)) walk(option.value, visit)
  }
}

export function messageArguments(text: string): Map<string, ArgumentKind> {
  const found = new Map<string, ArgumentKind>()
  const note = (name: string, kind: ArgumentKind) => {
    const known = found.get(name)
    // `{n} {n, plural, …}` shows the value and picks a form by it: callers pass a count already
    // formatted ("12.3K") as well as a number.
    if ((known === 'value' && kind === 'number') || (known === 'number' && kind === 'value')) found.set(name, 'count')
    else if (known === undefined || (known === 'value' && kind !== 'value')) found.set(name, kind)
  }
  walk(parse(text), (element) => {
    switch (element.type) {
      case TYPE.argument: note(element.value, 'value'); break
      case TYPE.number: note(element.value, 'number'); break
      case TYPE.date: case TYPE.time: note(element.value, 'date'); break
      case TYPE.select: note(element.value, 'string'); break
      case TYPE.plural: note(element.value, 'number'); break
      case TYPE.tag: note(element.value, 'tag'); break
      default: break
    }
  })
  return found
}

// The plural categories each `plural` argument covers, by argument name.
export function pluralCategories(text: string): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>()
  walk(parse(text), (element) => {
    if (element.type !== TYPE.plural) return
    const seen = found.get(element.value) ?? new Set<string>()
    for (const selector of Object.keys(element.options)) if (!selector.startsWith('=')) seen.add(selector)
    found.set(element.value, seen)
  })
  return found
}

// The plural forms a message must give in a language: `other`, and each form a whole number below a
// million takes. That leaves out the `many` of Portuguese, French, Spanish and Italian, which only
// exact millions take and which falls back to `other`; Russian's `many` (5 файлов) stays required.
const required = new Map<string, readonly string[]>()
export function requiredPluralCategories(locale: string): readonly string[] {
  let found = required.get(locale)
  if (found === undefined) {
    const rules = new Intl.PluralRules(locale)
    const all = rules.resolvedOptions().pluralCategories
    const seen = new Set<string>(['other'])
    for (let n = 0; n < 1_000_000 && seen.size < all.length; n++) seen.add(rules.select(n))
    found = all.filter((category) => seen.has(category))
    required.set(locale, found)
  }
  return found
}

// A `<` left in the text that is neither a tag nor quoted: a contributor's "<Enter>" would otherwise
// fail to parse, or become a tag, only when a language shows it.
export function unquotedAngles(text: string): string[] {
  const unquoted = text.replace(/'[{}#<>|][^']*'/g, '')
  const tags = new RegExp(`</?(?:${MESSAGE_TAGS.join('|')})>`, 'g')
  return [...unquoted.replace(tags, '').matchAll(/<\S[^<]{0,20}/g)].map((match) => match[0])
}

const TS_TYPE: Record<ArgumentKind, string> = { number: 'number', count: 'number | string', date: 'Date | number', string: 'string', value: 'unknown', tag: 'MessageTag' }

// The source of message-values.ts: each key with the values its English text takes.
export function messageValuesSource(en: Catalog): string {
  const tagged: string[] = []
  const lines = catalogEntries(en).map(([key, text]) => {
    const found = messageArguments(text)
    if ([...found.values()].includes('tag')) tagged.push(key)
    const fields = [...found].map(([name, kind]) => `${/^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name)}: ${TS_TYPE[kind]}`)
    return `  ${JSON.stringify(key)}: ${fields.length > 0 ? `{ ${fields.join('; ')} }` : 'NoValues'}`
  })
  return [
    '// Generated from locales/en.json by `pnpm --filter @antumi/desktop i18n:types`. Do not edit.',
    '// Each message key with the values its text takes; a test fails when this is out of date.',
    '',
    '// A tag in the text (<link>…</link>): tr() takes a function of that name for it. A marker, so',
    '// this file stays free of React types (Electron main reads it too).',
    'declare const tag: unique symbol',
    'export type MessageTag = typeof tag',
    '',
    '// A message that takes no values: passing one is an error too.',
    'export type NoValues = Record<string, never>',
    '',
    '// Rich text only tr() can show.',
    `export type TaggedKey = ${tagged.length > 0 ? tagged.map((key) => JSON.stringify(key)).join(' | ') : 'never'}`,
    '',
    'export interface MessageValues {',
    ...lines,
    '}',
    ''
  ].join('\n')
}
