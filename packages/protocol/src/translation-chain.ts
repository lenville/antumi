// Free of zod, so a plugin page's bundle can take it from the SDK.

// Where a translation is looked for in an interface language, first choice first: its own tag, its
// base language, then English (pt-BR, pt, en). A Chinese interface stops before English: the
// original text Antumi falls back to is Chinese.
export function translationChain(language: string): string[] {
  const base = language.split('-')[0] || language
  const chain = [language]
  if (base !== language) chain.push(base)
  if (base !== 'zh' && !chain.includes('en')) chain.push('en')
  return chain
}

// A plugin's own text in the interface language its call or page was given (locale): that
// language's, else its base language's, else English. Never `locale === 'en' ? en : zh`, which
// gives Chinese to every other language.
export function pickText<T>(texts: { readonly en: T } & { readonly [language: string]: T | undefined }, locale: string): T {
  for (const tag of translationChain(locale)) {
    const own = Object.hasOwn(texts, tag) ? texts[tag] : undefined
    if (own !== undefined) return own
  }
  return texts.en
}
