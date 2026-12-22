import { IntlMessageFormat, type FormatXMLElementFn, type PrimitiveType } from 'intl-messageformat'

// Namespace, then the rest of the key: { "Native": { "file": "File" } } holds `Native.file`.
// One level of nesting lets a bundle import only the namespaces it uses (Electron main does).
export type MessageCatalog = Readonly<Record<string, Readonly<Record<string, string>> | undefined>>

// English is the source language: every key exists in English, and a language without a text falls
// back to its base language (pt-BR → pt), then to English.
export function fallbackChain(language: string): string[] {
  const chain = [language]
  const base = language.split('-')[0]
  if (base && base !== language) chain.push(base)
  if (!chain.includes('en')) chain.push('en')
  return chain
}

// Formats each key in the first language of the chain that has it, with that language's plural
// rules, compiling a text once on first use. A text with no ICU syntax is returned as it is.
export class MessageFormatter {
  private readonly catalogs = new Map<string, MessageCatalog>()
  private readonly compiled = new Map<string, IntlMessageFormat | string>()

  add(language: string, catalog: MessageCatalog): void {
    this.catalogs.set(language, catalog)
    this.compiled.clear()
  }

  has(language: string): boolean {
    return this.catalogs.has(language)
  }

  // The text a key shows in a language, and the language it actually comes from.
  lookup(language: string, key: string): { language: string; text: string } | undefined {
    for (const each of fallbackChain(language)) {
      const text = this.own(each, key)
      if (text !== undefined) return { language: each, text }
    }
    return undefined
  }

  parts<T>(language: string, key: string, values?: Record<string, PrimitiveType | T | FormatXMLElementFn<T>>): Array<string | T> {
    for (const each of fallbackChain(language)) {
      const text = this.own(each, key)
      if (text === undefined) continue
      try {
        const message = this.compile(each, key, text)
        return typeof message === 'string' ? [message] : message.formatToParts<T>(values).map((part) => part.value)
      } catch {
        // A text that does not parse or fit its values (tests forbid both) falls back down the chain.
      }
    }
    return [key]
  }

  private own(language: string, key: string): string | undefined {
    const dot = key.indexOf('.')
    return this.catalogs.get(language)?.[key.slice(0, dot)]?.[key.slice(dot + 1)]
  }

  private compile(language: string, key: string, text: string): IntlMessageFormat | string {
    const id = `${language}\u0000${key}`
    let message = this.compiled.get(id)
    if (message === undefined) {
      // Only text without a brace, a tag or ICU's escaped apostrophe (`''`) is already final.
      message = /[{<]|''/.test(text) ? new IntlMessageFormat(text, language) : text
      this.compiled.set(id, message)
    }
    return message
  }
}
