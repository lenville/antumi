import { agentDescriptor, takesWork, type Routine } from '@antumi/protocol'
import { useCore } from '../core-store'
import { localized, t } from '../i18n'
import { useInstalledAgents } from '../installed-agents'
import { agentLabel } from '../labels'
import { AgentAvatar } from './AgentAvatar'
import { ChatPicker, type PickerOption } from './ChatPicker'

// Whether a handed-off task starts at once or waits for the user (feature routine-handoff).
export const HANDOFF_START_OPTIONS: readonly { value: 'start' | 'keep'; label: string }[] = localized(() => ([
  { value: 'start', label: t('RoutineEditor.handoffStartNow') },
  { value: 'keep', label: t('RoutineEditor.handoffStartKeep') }
]))

// A saved agent among the picker's values, which are otherwise the bare agents' own names.
export const PROFILE = 'profile:'
// A team among the handoff picker's values, named as a saved agent is: `${SQUAD}<id>`.
export const SQUAD = 'squad:'
// A handoff's target as the picker names it, null for none (feature routine-handoff).
export function handoffValueOf(handoff: Routine['handoff']): string | null {
  if (!handoff) return null
  if (handoff.kind === 'agent') return handoff.agent
  if (handoff.kind === 'profile') return `${PROFILE}${handoff.profileId}`
  return `${SQUAD}${handoff.squadId}`
}
// Whether a picked value names a team: a team's task cannot run unattended, so it stays pending.
export function handoffIsTeam(value: string | null): boolean {
  return value?.startsWith(SQUAD) ?? false
}

// The targets a handoff may name: saved agents that take work, the installed agents unattended
// runs go on, and the teams not archived (feature routine-handoff).
export function useHandoffTargetOptions(): readonly PickerOption[] {
  const profiles = useCore((s) => s.agentProfiles)
  const squads = useCore((s) => s.squads)
  const profilesSupported = useCore((s) => s.rpc?.features.includes('routine-profiles') ?? false)
  const installed = useInstalledAgents().filter((agent) => agentDescriptor(agent).capabilities.unattended)
  const takers = profilesSupported ? Object.values(profiles).filter((each) => each.archivedAt == null && takesWork(each)).sort((a, b) => a.name.localeCompare(b.name)) : []
  const teams = Object.values(squads).filter((squad) => squad.archivedAt == null).sort((a, b) => a.name.localeCompare(b.name))
  return [
    ...takers.map((each) => ({ value: `${PROFILE}${each.id}`, label: each.name, description: t('RoutineEditor.savedAgentOn', { agent: agentLabel(each.agent) }), icon: <AgentAvatar id={each.id} /> })),
    ...installed.map((agent) => ({ value: agent, label: agentLabel(agent) })),
    ...teams.map((squad) => ({ value: `${SQUAD}${squad.id}`, label: squad.name, description: t('RoutineEditor.handoffTeam') }))
  ]
}

// Who a run's result goes on to, as the routine editor and the conversation's handoff both ask.
export function HandoffTargetPicker({ value, onChange, disabled = false }: { value: string | null; onChange: (value: string) => void; disabled?: boolean }) {
  return (
    <ChatPicker
      label={t('RoutineEditor.handoffTarget')}
      value={value}
      placeholder={t('RoutineEditor.handoffPickTarget')}
      search={{ label: t('RoutineEditor.searchHandoffTargets'), empty: t('RoutineEditor.noMatchingHandoffTargets') }}
      options={useHandoffTargetOptions()}
      disabled={disabled}
      onChange={onChange}
    />
  )
}