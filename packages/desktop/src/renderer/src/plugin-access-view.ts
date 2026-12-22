import { pluginAccessScopeText, type PluginAccess, type PluginAccessAdded, PluginAccessGrant, PluginAccessScope, PluginContribution, PluginContributionKind, PluginSkipped } from '@antumi/protocol'
import { shownText } from './components/shown-text'
import { getLocale, type MessageKey, t, translation } from './i18n'

export function scopeText(scope: PluginAccessScope): string {
  return pluginAccessScopeText(scope, getLocale())
}

export type AccessLine = { id: string; text: string }
// antumi is enforced by core; declared is the plugin's own word, which Antumi does not hold it to;
// brings is what neither says: code, MCP servers, sign-ins, variables, skills and slash commands.
// Text of the package's own choosing shows its invisible marks, and an address as it is reached.
// reasons is why the plugin says it wants each grant, apart from the lines: a long one between them
// would push the rest out of sight.
export type AccessView = { antumi: AccessLine[]; declared: AccessLine[]; brings: AccessLine[]; reasons: Array<AccessLine & { why: string }> }

function reason(grant: PluginAccessGrant): string | undefined {
  const why = translation(grant.translations)?.why ?? grant.why
  return why === undefined ? undefined : shownText(why)
}

// The host in the letters a browser would use (xn--), not lookalikes of another's.
// A long one loses the end of its path only, and says how long it all is: whose site it is reads
// from the end of the host (api.github.com.….evil.example), so that is always whole.
const ADDRESS_SHOWN = 200
const PATH_SHOWN = 40
function address(url: string): string {
  const parsed = URL.canParse(url) ? new URL(url) : null
  const reached = parsed ? parsed.href : shownText(url)
  const room = Math.max(ADDRESS_SHOWN, (parsed ? parsed.origin.length : 0) + PATH_SHOWN)
  return reached.length > room ? `${reached.slice(0, room)}…${t('PluginAccess.addressLength', { count: reached.length })}` : reached
}

export function accessView(access: PluginAccess | PluginAccessAdded): AccessView {
  const added: Partial<PluginAccessAdded> = access
  return {
    antumi: access.antumi.map((grant) => ({ id: grant.scope, text: scopeText(grant.scope) })),
    reasons: access.antumi.flatMap((grant) => {
      const why = reason(grant)
      return why ? [{ id: grant.scope, text: t('PluginAccess.reason', { scope: scopeText(grant.scope), why }), why }] : []
    }),
    declared: [
      ...access.network.map((origin) => ({ id: `network:${origin}`, text: t('PluginAccess.site', { origin }) })),
      ...(access.networkFromSettings ? [{ id: 'network-settings', text: t('PluginAccess.siteFromSettings') }] : []),
      ...access.files.map((file) => ({ id: `file:${file.mode}:${file.path}`, text: t(file.mode === 'write' ? 'PluginAccess.fileWrite' : 'PluginAccess.fileRead', { path: shownText(file.path) }) })),
      ...access.processes.map((name) => ({ id: `process:${name}`, text: t('PluginAccess.process', { name: shownText(name) }) }))
    ],
    brings: [
      ...(added.code ? [{ id: 'code', text: t('PluginAccess.addedCode') }] : []),
      ...(added.mcpServers ?? []).map((server) => ({ id: `mcp:${server.name}`, text: server.url ? t('PluginAccess.addedMcpRemote', { name: server.name, url: address(server.url) }) : t('PluginAccess.addedMcpScript', { name: server.name }) })),
      ...(added.env ?? []).map((name) => ({ id: `env:${name}`, text: t('PluginAccess.addedEnv', { name }) })),
      ...(added.signInOrigins ?? []).map((origin) => ({ id: `sign-in:${origin}`, text: t('PluginAccess.addedSignIn', { origin }) })),
      ...(added.skills ?? []).map((path) => ({ id: `skill:${path}`, text: t('PluginAccess.addedSkill', { path: shownText(path) }) })),
      ...(added.chatCommands ?? []).map((name) => ({ id: `command:${name}`, text: t('PluginAccess.addedChatCommand', { name }) }))
    ]
  }
}

// How much of each kind a dialog's list holds, for its first line: the package makes the list as
// long as it likes, and what is below the edge is still counted here. others: how much the dialog
// lists beside them (its pages, looks and when it runs).
export function accessOverview(lists: ReadonlyArray<PluginAccess | PluginAccessAdded | undefined>, others = 0): string {
  const all: Array<Partial<PluginAccessAdded>> = lists.flatMap((list) => list ? [list] : [])
  const count = (kind: 'antumi' | 'mcpServers' | 'env' | 'signInOrigins' | 'network' | 'files' | 'processes' | 'skills' | 'chatCommands') => all.reduce((sum, list) => sum + (list[kind]?.length ?? 0), 0)
  const said = (key: 'PluginAccess.grantCount' | 'PluginAccess.mcpCount' | 'PluginAccess.envCount' | 'PluginAccess.signInCount' | 'PluginAccess.siteCount' | 'PluginAccess.fileCount' | 'PluginAccess.processCount' | 'PluginAccess.skillCount' | 'PluginAccess.commandCount' | 'PluginAccess.otherCount', number: number) => number > 0 ? [t(key, { count: number })] : []
  const parts = [
    ...said('PluginAccess.grantCount', count('antumi')),
    ...(all.some((list) => list.code) ? [t('PluginAccess.hasCode')] : []),
    ...said('PluginAccess.mcpCount', count('mcpServers')),
    ...said('PluginAccess.envCount', count('env')),
    ...said('PluginAccess.signInCount', count('signInOrigins')),
    ...said('PluginAccess.siteCount', count('network')),
    ...(all.some((list) => list.networkFromSettings) ? [t('PluginAccess.siteFromSettingsShort')] : []),
    ...said('PluginAccess.fileCount', count('files')),
    ...said('PluginAccess.processCount', count('processes')),
    ...said('PluginAccess.skillCount', count('skills')),
    ...said('PluginAccess.commandCount', count('chatCommands')),
    ...said('PluginAccess.otherCount', others)
  ]
  return parts.length > 0 ? t('PluginAccess.overview', { parts: parts.join(t('labels.listSeparator')) }) : ''
}

// One line for a collapsed row. No list at all is not the same as an empty one: a plugin that never
// declared one may reach anything.
export function accessSummary(access: PluginAccess | undefined): string {
  if (!access) return t('PluginAccess.missing')
  const antumi = access.antumi.length === 0 ? t('PluginAccess.antumiNone') : t('PluginAccess.antumiCount', { count: access.antumi.length })
  const parts = [
    access.network.length > 0 ? t('PluginAccess.siteCount', { count: access.network.length }) : '',
    access.networkFromSettings ? t('PluginAccess.siteFromSettingsShort') : '',
    access.files.length > 0 ? t('PluginAccess.fileCount', { count: access.files.length }) : '',
    access.processes.length > 0 ? t('PluginAccess.processCount', { count: access.processes.length }) : ''
  ].filter(Boolean)
  return `${antumi} · ${parts.length === 0 ? t('PluginAccess.declaredNone') : t('PluginAccess.declaredSome', { parts: parts.join(t('labels.listSeparator')) })}`
}

const KIND_TEXT = {
  skill: 'PluginAccess.kindSkill',
  chatCommand: 'PluginAccess.kindChatCommand',
  mcpServer: 'PluginAccess.kindMcpServer',
  pet: 'PluginAccess.kindPet',
  markdownTheme: 'PluginAccess.kindMarkdownTheme',
  palette: 'PluginAccess.kindPalette'
} as const satisfies Record<PluginContributionKind, MessageKey>

export type ContributionRow = { id: string; kind: string; name: string; skipped?: string }

// A skill, pet, theme or palette is declared by its package path, which is not what a person calls
// it. A skill's name is its folder's; `known` supplies the name a pet, theme or palette has when it is there.
export function contributionRows(contributions: readonly PluginContribution[], skipped: readonly PluginSkipped[] = [], known?: (item: PluginContribution) => string | undefined): ContributionRow[] {
  return contributions.map((item) => {
    const why = skipped.find((entry) => entry.kind === item.kind && entry.name === item.name)?.reason
    const name = item.kind === 'skill' || item.kind === 'pet' || item.kind === 'markdownTheme' || item.kind === 'palette' ? known?.(item) ?? item.name.split('/').filter(Boolean).pop() ?? item.name : item.name
    return { id: `${item.kind}:${item.name}`, kind: t(KIND_TEXT[item.kind]), name: shownText(name), ...(why !== undefined ? { skipped: why } : {}) }
  })
}
