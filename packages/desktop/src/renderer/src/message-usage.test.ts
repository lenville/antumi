import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { catalogEntries, type Catalog } from '../../shared/message-arguments'

// Every key costs a translation in each language, so a key no code reads should go. A key counts as
// read when its full name appears as a string anywhere in desktop source (a t() call, a table of
// keys), or when it matches a key built from a template. Templates are declared here: a new one
// fails until added, and a declared one that no longer occurs fails too.
const DYNAMIC_KEYS = [
  'Webhook.platform.*',
  'Webhook.kind.*',
  'Webhook.content.*',
  'Webhook.result.*',
  'AgentChannels.*.create',
  'AgentChannels.*.ids',
  'AgentChannels.*.tokens',
  'AgentChannels.delivery.*',
  'AgentChannels.request.*',
  'AgentProfiles.callState.*',
  'AgentProfiles.deleteBlocker.*',
  'AutoInvestigation.status.*',
  'CcSwitchImport.busy.*',
  'CcSwitchImport.issue.*',
  'ProjectColor.color.*',
  'Readiness.state.*',
  'SourceAutomation.group.*',
  'SourceFix.state.*',
  'SourceUpdates.delivery.*',
  'SourceWriteback.outcome.*',
  'SourceWriteback.ownership.*',
  'SourceWriteback.planTitle.*',
  'SourceWriteback.preview.*',
  'SourceWriteback.state.*',
  'SourceWriteback.trigger.*',
  'TaskChannelSource.stage.*',
  'TaskChannelSource.state.*',
  'UsageAnalytics.action.*',
  'UsageAnalytics.state.*',
  'WechatRemote.error.*',
  'WechatRemote.notification.*',
  'WechatRemote.state.*'
]

const root = fileURLToPath(new URL('../../', import.meta.url))
const shared = new URL('../../shared/', import.meta.url)
const en: Catalog = JSON.parse(readFileSync(new URL('locales/en.json', shared), 'utf8'))
const KEYS = catalogEntries(en).map(([key]) => key)
const NAMESPACES = new Set(Object.keys(en))

function sources(): string[] {
  return readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((path) => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path) && !path.endsWith('message-values.ts'))
    .map((path) => readFileSync(join(root, path), 'utf8'))
}

function usage(texts: readonly string[]): { literals: Set<string>; templates: Set<string> } {
  const literals = new Set<string>()
  const templates = new Set<string>()
  for (const text of texts) {
    for (const match of text.matchAll(/(['"`])([A-Za-z_$][\w$]*\.[\w.$-]+)\1/g)) if (match[2]) literals.add(match[2])
    for (const match of text.matchAll(/`([A-Za-z_$][\w$]*)\.([^`]*\$\{[^`]*)`/g)) {
      const [, namespace = '', rest = ''] = match
      // `Native.${string}` is a type, not a key built at run time.
      if (NAMESPACES.has(namespace) && !rest.includes('${string}')) templates.add(`${namespace}.${rest.replace(/\$\{[^}]*\}/g, '*')}`)
    }
  }
  return { literals, templates }
}

const pattern = (template: string) => new RegExp(`^${template.split('*').map((part) => part.replace(/[.$]/g, '\\$&')).join('[^.]+')}$`)

describe('message keys in use', () => {
  const { literals, templates } = usage(sources())
  const patterns = DYNAMIC_KEYS.map(pattern)
  const unused = KEYS.filter((key) => !literals.has(key) && !patterns.some((each) => each.test(key)))

  it('declares every key built from a template, and each declared template still matches keys', () => {
    expect([...templates].sort()).toEqual([...DYNAMIC_KEYS].sort())
    for (const template of DYNAMIC_KEYS) expect(KEYS.some((key) => pattern(template).test(key)), template).toBe(true)
    // `Readiness.${state}` would cover the whole namespace and hide its dead keys: give it a segment.
    expect(DYNAMIC_KEYS.filter((template) => /^[^.]+\.\*$/.test(template))).toEqual([])
  })

  it('has no key that no code reads', () => {
    expect(unused).toEqual([])
  })
})
