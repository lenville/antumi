import type { AgentKind } from '@antumi/protocol'
import { setChatSettings, useCore } from '../core-store'
import { t } from '../i18n'
import { SettingsRow, Toggle } from './SettingsControls'

// An agent's own switch for predicting the user's next message, in its run settings, named as the
// agent names it itself (Claude Code: prompt suggestions; Codex: show predictions). An older core
// has one switch, Claude Code's, and no other agent's.
export function promptSuggestionsShown(agent: AgentKind, settings: { promptSuggestionsByAgent?: unknown }): boolean {
  return agent === 'claude' || settings.promptSuggestionsByAgent !== undefined
}

// startsLater: the agent reads the setting as it starts, not while it runs.
export function PromptSuggestionsRow({ agent, startsLater = false }: { agent: AgentKind; startsLater?: boolean }) {
  const settings = useCore((s) => s.chatSettings)
  if (!settings) return null
  const byAgent = settings.promptSuggestionsByAgent
  const checked = byAgent ? (byAgent[agent] ?? true) : settings.promptSuggestions
  return (
    <SettingsRow
      label={agent === 'codex' ? t('SettingsPage.showPredictions') : t('SettingsPage.promptSuggestions')}
      description={t('SettingsPage.predictYourNextMessageInGrayAfterEach', { startsLater: String(startsLater) })}
      control={(labelId) => (
        <Toggle labelId={labelId} checked={checked} onChange={(next) => void setChatSettings(byAgent ? { promptSuggestionsByAgent: { [agent]: next } } : { promptSuggestions: next })} />
      )}
    />
  )
}

export function CodexRuntimeFields() {
  return <PromptSuggestionsRow agent="codex" />
}
