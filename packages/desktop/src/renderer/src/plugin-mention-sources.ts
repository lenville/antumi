import { translationFor, type PastedTextOrigin, type PluginInfo, type PluginMentionItem, type PluginMentionResolved, type PluginMentionSource, type RpcParams } from '@antumi/protocol'
import { contentLocale } from '../../shared/ui-languages'
import { pluginName } from './plugin-name'

// One `@` source of an enabled plugin, as a category of the composer's menu after the built-in ones.
export type PluginMentionTab = {
  group: `plugin:${string}`
  plugin: string
  pluginName: string
  source: string
  label: string
  // Only a plugin that may read conversations is told which one is being written in.
  readsConversations: boolean
}

export const isPluginMentionGroup = (group: string): group is `plugin:${string}` => group.startsWith('plugin:')

export function pluginMentionTabs(plugins: readonly PluginInfo[] | null, language: string): PluginMentionTab[] {
  return (plugins ?? []).filter((plugin) => plugin.enabled && !plugin.problem).flatMap((plugin) => (plugin.mentions ?? []).map((source: PluginMentionSource) => ({
    group: `plugin:${plugin.id}:${source.id}` as const,
    plugin: plugin.id,
    pluginName: pluginName(plugin),
    source: source.id,
    label: translationFor(source.translations, language)?.label ?? source.label,
    readsConversations: (plugin.access?.antumi ?? []).some((grant) => grant.scope === 'conversations:read')
  })))
}

export function pluginMentionSearch(tab: PluginMentionTab, query: string, conversationId: string | null | undefined, language: string): RpcParams<'plugins.mention'> {
  return { id: tab.plugin, source: tab.source, action: 'search', query, locale: contentLocale(language), language, ...(tab.readsConversations && conversationId ? { conversationId } : {}) }
}

export function pluginMentionResolve(tab: PluginMentionTab, item: PluginMentionItem, conversationId: string | null | undefined, language: string): RpcParams<'plugins.mention'> {
  return { id: tab.plugin, source: tab.source, action: 'resolve', item: item.id, locale: contentLocale(language), language, ...(tab.readsConversations && conversationId ? { conversationId } : {}) }
}

export function pluginMentionOrigin(tab: PluginMentionTab, item: PluginMentionItem, resolved: PluginMentionResolved): PastedTextOrigin {
  return { plugin: tab.plugin, title: resolved.title, source: tab.source, item: item.id, ...(resolved.url ? { url: resolved.url } : {}) }
}
