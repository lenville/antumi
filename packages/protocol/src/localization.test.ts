import { describe, expect, it } from 'vitest'
import { MAX_TRANSLATION_LANGUAGES, TextTranslations, resolveUiLocale, translatedText, translationFor } from './localization'
import { pickText, translationChain } from './translation-chain'
import { PluginManifest } from './plugin'
import { PluginCallContext } from './plugin-host'
import { PluginPageHostMessage } from './plugin-page'
import { rpcSchemas } from './rpc'
import { LoginNotice, LoginPrompt, SettingField } from './source'
import { agentDescriptor, agentModeText } from './agents'

describe('interface locale', () => {
  it('uses simplified Chinese for Chinese systems and English for other systems', () => {
    for (const tag of ['zh', 'zh-CN', 'zh-TW', 'ZH-hant-HK']) expect(resolveUiLocale('system', [tag])).toBe('zh-CN')
    for (const tag of ['en-US', 'en-GB', 'ja-JP', 'de-DE']) expect(resolveUiLocale('system', [tag])).toBe('en')
    expect(resolveUiLocale('system', [])).toBe('en')
    expect(resolveUiLocale('system', ['en-US', 'zh-CN'])).toBe('en')
  })

  it('honors a manual language', () => {
    expect(resolveUiLocale('en', ['zh-CN'])).toBe('en')
    expect(resolveUiLocale('zh-CN', ['en-US'])).toBe('zh-CN')
  })
})

describe('provider presentation compatibility', () => {
  it('keeps old source fields unchanged and overlays only available English text', () => {
    const original = SettingField.parse({ key: 'query', type: 'text', label: '筛选', hint: '说明', required: true })
    expect(translatedText(original, 'en')).toEqual(original)
    const bilingual = SettingField.parse({ ...original, translations: { en: { label: 'Filter' } } })
    expect(translatedText(bilingual, 'en')).toMatchObject({ label: 'Filter', hint: '说明', key: 'query', required: true })
    expect(translatedText(bilingual, 'zh-CN')).toBe(bilingual)
  })

  it('carries sign-in prompts, choices, links, retry errors, and notices without changing values', () => {
    const prompt = LoginPrompt.parse({ kind: 'select', label: '选择', error: '错误', translations: { en: { label: 'Choose', error: 'Try again' } }, options: [{ value: 'value', label: '选项', translations: { en: { label: 'Option' } } }], link: { url: 'https://example.com', label: '链接', translations: { en: { label: 'Link' } } } })
    expect(translatedText(prompt, 'en')).toMatchObject({ label: 'Choose', error: 'Try again' })
    expect(translatedText(prompt.options![0]!, 'en')).toMatchObject({ value: 'value', label: 'Option' })
    expect(translatedText(prompt.link!, 'en')).toMatchObject({ url: 'https://example.com', label: 'Link' })
    const notice = LoginNotice.parse({ message: '登录中', code: 'code', translations: { en: { message: 'Signing in' } } })
    expect(translatedText(notice, 'en')).toMatchObject({ message: 'Signing in', code: 'code' })
  })
})

describe('translations in any language', () => {
  const manifest = (translations: unknown) => PluginManifest.safeParse({ id: 'acme.demo', version: '1.0.0', engines: { antumi: '>=0.1.0' }, entry: { runtime: 'node', main: 'main.mjs' }, name: '演示', description: '说明', translations, contributes: { pages: [{ id: 'reader', label: '阅读', translations, entry: 'page/index.html' }] } }).success

  it('accepts canonical BCP 47 keys, with or without English', () => {
    expect(manifest({ en: { name: 'Demo' } })).toBe(true)
    expect(manifest({ en: { name: 'Demo' }, 'pt-BR': { name: 'Demonstração', description: 'Descrição' }, ja: { name: 'デモ' }, 'zh-TW': { name: '示範' } })).toBe(true)
    expect(manifest({ 'pt-BR': { name: 'Demonstração' } })).toBe(true)
    expect(TextTranslations.safeParse({ fr: { label: 'Filtre', hint: 'Aide' } }).success).toBe(true)
  })

  it('refuses a key that is no canonical tag, an inner shape over its limits, and too many languages', () => {
    for (const key of ['pt_BR', 'pt-br', 'PT-BR', 'en_US', '', 'en-']) expect(manifest({ [key]: { name: 'x' } })).toBe(false)
    expect(manifest({ 'pt-BR': { name: 'x'.repeat(65) } })).toBe(false)
    const many = (count: number) => Object.fromEntries(['en', 'de', 'fr', 'es', 'it', 'pt', 'pt-BR', 'ja', 'ko', 'ru', 'ar', 'hi', 'tr', 'nl', 'pl', 'sv', 'uk'].slice(0, count).map((tag) => [tag, { name: tag }]))
    expect(manifest(many(MAX_TRANSLATION_LANGUAGES))).toBe(true)
    expect(manifest(many(MAX_TRANSLATION_LANGUAGES + 1))).toBe(false)
  })

  it('looks a language up in itself, its base language, then English, field by field; a Chinese interface keeps the original', () => {
    expect(translationChain('pt-BR')).toEqual(['pt-BR', 'pt', 'en'])
    expect(translationChain('en-GB')).toEqual(['en-GB', 'en'])
    expect(translationChain('en')).toEqual(['en'])
    expect(translationChain('zh-CN')).toEqual(['zh-CN', 'zh'])
    const field = SettingField.parse({ key: 'query', type: 'text', label: '筛选', hint: '说明', required: true, translations: { en: { label: 'Filter', hint: 'Help' }, pt: { hint: 'Ajuda' }, 'pt-BR': { label: 'Filtro' } } })
    expect(translatedText(field, 'pt-BR')).toMatchObject({ label: 'Filtro', hint: 'Ajuda' })
    expect(translatedText(field, 'pt-PT')).toMatchObject({ label: 'Filter', hint: 'Ajuda' })
    expect(translatedText(field, 'ja')).toMatchObject({ label: 'Filter', hint: 'Help' })
    expect(translatedText(field, 'en')).toMatchObject({ label: 'Filter', hint: 'Help' })
    expect(translatedText(field, 'zh-CN')).toBe(field)
    expect(translationFor(undefined, 'pt-BR')).toBeUndefined()
    expect(translationFor({ ja: { label: 'フィルター' } }, 'pt-BR')).toBeUndefined()
  })

  it('lets plugin code pick its own text the same way', () => {
    const texts = { 'zh-CN': '同步', en: 'Sync', 'pt-BR': 'Sincronizar' }
    expect(pickText(texts, 'pt-BR')).toBe('Sincronizar')
    expect(pickText(texts, 'zh-CN')).toBe('同步')
    expect(pickText(texts, 'en-GB')).toBe('Sync')
    expect(pickText(texts, 'ja')).toBe('Sync')
    expect(pickText({ en: 'Sync', pt: 'Sincronizar' }, 'pt-BR')).toBe('Sincronizar')
  })

  it('carries the interface language to a plugin beside its Chinese or English', () => {
    const context = { settings: {}, secrets: {}, dataDir: '/data' }
    expect(PluginCallContext.safeParse({ ...context, locale: 'en', language: 'pt-BR' }).success).toBe(true)
    expect(PluginCallContext.safeParse({ ...context, locale: 'zh-CN' }).success).toBe(true)
    expect(PluginCallContext.safeParse({ ...context, locale: 'pt-BR' }).success).toBe(false)
    expect(PluginCallContext.safeParse({ ...context, locale: 'en', language: 'pt_BR' }).success).toBe(false)
    const init = { antumiPluginPage: 'token', kind: 'init', theme: { scheme: 'dark', variables: {} }, state: null }
    expect(PluginPageHostMessage.safeParse({ ...init, locale: 'en', language: 'pt-BR' }).success).toBe(true)
    expect(PluginPageHostMessage.safeParse({ ...init, locale: 'pt-BR' }).success).toBe(false)
    expect(rpcSchemas['plugins.command'].params.safeParse({ id: 'acme.demo', command: 'sync', locale: 'en', language: 'pt-BR' }).success).toBe(true)
  })
})

describe('Agent presentation', () => {
  it('localizes text while preserving execution rules and native mode names', () => {
    for (const agent of ['claude', 'codex', 'cursor'] as const) {
      const zh = agentDescriptor(agent)
      const en = agentDescriptor(agent, 'en')
      expect(en.capabilities).toBe(zh.capabilities)
      expect(en.startModes).toBe(zh.startModes)
      expect(en.defaultStartMode).toBe(zh.defaultStartMode)
      expect(en.environment.role).not.toMatch(/\p{Script=Han}/u)
    }
    expect(agentModeText('codex', 'readOnly', 'en')?.label).toBe('Read only')
    expect(agentModeText('cursor', 'readOnly', 'en')?.label).toBe('Ask')
    expect(agentModeText('cursor', 'auto', 'zh-CN')?.label).toBe('自动审核')
    expect(agentModeText('cursor', 'auto', 'en')?.label).toBe('Auto-review')
    expect(agentModeText('cursor', 'bypass', 'zh-CN')?.label).toBe('全部放行')
    expect(agentModeText('cursor', 'bypass', 'en')?.label).toBe('Allow everything')
    expect(agentModeText('codex', 'unknown', 'en')).toBeUndefined()
    expect(agentModeText('antigravity', 'auto', 'zh-CN')?.label).toBe('自动判断')
    expect(agentModeText('antigravity', 'plan', 'zh-CN')?.label).toBe('规划')
    expect(agentModeText('antigravity', 'bypass', 'zh-CN')?.label).toBe('全部放行')
    expect(agentModeText('antigravity', 'auto', 'en')?.label).toBe('Automatic')
    expect(agentModeText('antigravity', 'plan', 'en')?.label).toBe('Plan')
    expect(agentModeText('antigravity', 'bypass', 'en')?.label).toBe('Allow everything')
    for (const [agent, zhLabel, enLabel] of [
      ['qoder', 'Qoder（国际版）', 'Qoder (Global)'],
      ['qodercn', 'Qoder CN（国内版）', 'Qoder CN'],
      ['kiro', 'Kiro CLI', 'Kiro CLI']
    ] as const) {
      const zh = agentDescriptor(agent, 'zh-CN')
      const en = agentDescriptor(agent, 'en')
      expect(zh.label).toBe(zhLabel)
      expect(en.label).toBe(enLabel)
      expect(en.label).not.toMatch(/\p{Script=Han}/u)
      expect(en.environment.role).not.toMatch(/\p{Script=Han}/u)
      expect(en.environment.install).not.toMatch(/\p{Script=Han}/u)
      expect(en.environment.signIn).not.toMatch(/\p{Script=Han}/u)
      expect(en.usageWhere).not.toMatch(/\p{Script=Han}/u)
    }
  })

  it('provides localized outdated copy for every agent that checks version or protocol compatibility', () => {
    for (const agent of ['opencode', 'kimi', 'cursor', 'pi', 'gemini', 'omp', 'trae', 'hermes', 'antigravity', 'kiro'] as const) {
      const zh = agentDescriptor(agent, 'zh-CN').environment.outdated
      const en = agentDescriptor(agent, 'en').environment.outdated
      expect(zh?.status).toBeTruthy()
      expect(zh?.hint).toBeTruthy()
      expect(en?.status).toBeTruthy()
      expect(en?.hint).toBeTruthy()
      expect(en?.status).not.toMatch(/\p{Script=Han}/u)
      expect(en?.hint).not.toMatch(/\p{Script=Han}/u)
    }
  })
})
