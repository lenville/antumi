import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { PluginCallContext } from '../../protocol/src/plugin-host.js'
import { PluginPageHostMessage } from '../../protocol/src/plugin-page.js'
import { PluginSettingValue } from '../../protocol/src/plugin-settings.js'

// What SDK 0.14.0 bundles, copied as it was: plugins built with it must keep working whatever
// language the interface is in.
const OldPluginCallContext = z.object({
  settings: z.record(z.string(), PluginSettingValue),
  secrets: z.record(z.string(), z.string()),
  locale: z.enum(['zh-CN', 'en']),
  dataDir: z.string().min(1).max(4096)
})
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function theme(value: unknown): boolean {
  return record(value) && (value.scheme === 'light' || value.scheme === 'dark') && record(value.variables)
    && Object.entries(value.variables).every(([key, value]) => key.length <= 64 && typeof value === 'string' && value.length <= 500)
}
function oldInit(value: unknown): boolean {
  if (!record(value) || typeof value.antumiPluginPage !== 'string') return false
  return value.kind === 'init' && theme(value.theme) && (value.locale === 'zh-CN' || value.locale === 'en') && Object.hasOwn(value, 'state')
}

describe('a plugin built with SDK 0.14.0', () => {
  // What core and the desktop send for a Portuguese interface.
  const context = { settings: { loud: true }, secrets: {}, locale: 'en', language: 'pt-BR', dataDir: '/data/acme/files' }
  const init = { antumiPluginPage: 'token', kind: 'init', theme: { scheme: 'dark', variables: { '--bg': '#000' } }, state: null, locale: 'en', language: 'pt-BR' }

  it('takes the call context of a third interface language, reading it as English', () => {
    const sent = PluginCallContext.parse(context)
    expect(OldPluginCallContext.parse(sent)).toEqual({ settings: { loud: true }, secrets: {}, locale: 'en', dataDir: '/data/acme/files' })
  })

  it('opens a page in a third interface language', () => {
    expect(PluginPageHostMessage.safeParse(init).success).toBe(true)
    expect(oldInit(init)).toBe(true)
  })
})
