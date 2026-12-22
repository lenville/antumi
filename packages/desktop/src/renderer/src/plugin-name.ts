import type { PluginInfo, PluginInspection } from '@antumi/protocol'
import { getLanguage, t, translation } from './i18n'
import { isSettingsPage, pluginPageLabel } from './plugin-pages'

type Named = Pick<PluginInfo | PluginInspection, 'id' | 'name' | 'translations' | 'sources' | 'pages'>

// A list as PluginInspection has it, without those a newer core lists and this version cannot read.
export const known = <Item,>(items: ReadonlyArray<Item | null> | undefined): Item[] => (items ?? []).filter((item): item is Item => item !== null)

// The name the plugin gives itself, in the interface language; older plugins have none and are
// called by what they provide; a settings page is typically labelled just "Settings", so not by it.
export function pluginName(plugin: Named): string {
  const own = translation(plugin.translations)?.name ?? plugin.name
  if (own) return own
  const sources = known(plugin.sources)
  const names = sources.length > 0 ? sources.map((source) => source.name) : known(plugin.pages).filter((page) => !isSettingsPage(page)).map((page) => pluginPageLabel(page, getLanguage()))
  return names.join(t('labels.listSeparator')) || plugin.id
}

export function pluginDescription(plugin: Pick<PluginInfo, 'description' | 'translations'>): string | undefined {
  return (translation(plugin.translations)?.description ?? plugin.description) || undefined
}
