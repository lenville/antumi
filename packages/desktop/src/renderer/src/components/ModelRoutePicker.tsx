import { Fragment, useEffect, useId, useRef, useState } from 'react'
import { t } from '../i18n'
import { BoltIcon, BrainIcon, LockIcon } from './icons'
import { Segmented, Toggle } from './SettingsControls'
import { ChatModelMenu, ChatPicker, PickerItem, PickerShell, type ModelDefaultChoice, type ModelOption, type PickerOption, type PickerSize } from './ChatPicker'
import { labelValue } from '../text-punctuation'

// A model together with the speed tiers it runs at; none listed, no speed row for it.
export type RouteModel = ModelOption & { tiers?: readonly PickerOption[] }

// Where a run goes, as one field: the agent, the provider, the model, how hard it thinks and how fast
// it runs, in a single menu. Providers list in a column on the left (only when there is a choice), the
// model's own efforts and speeds below its list. The button names them: "DeepSeek · V4 Pro · 高", a
// tinted bolt after them while a faster tier is on. For settings, dialogs and forms as one field; the
// composer's toolbar splits it (`split`): the agent's mark opens the whole menu, the model, the effort
// and the speed beside it each a control of their own. Presentational: the caller resolves catalogs and
// defaults, as the agent pickers do.
// What the model takes besides its name, one row each below the list: its effort levels as a
// segmented track, and its speed as a switch when it has one tier besides Standard, else as a track.
function RouteSettings({ efforts, effort, tiers, tier, disabled, onEffort, onTier }: {
  efforts: readonly PickerOption[]
  effort: string | null
  tiers: readonly PickerOption[]
  tier: string | null | undefined
  disabled: boolean
  onEffort: (effort: string) => void
  onTier?: (tier: string) => void
}) {
  const id = useId()
  const extra = tiers.filter((each) => each.value !== 'default')
  const single = extra.length === 1 ? extra[0] : undefined
  if (efforts.length === 0 && extra.length === 0) return null
  const current = tier ?? 'default'
  return (
    <div className="model-route-settings">
      {efforts.length > 0 && (
        <div className="model-route-setting">
          <span id={`${id}-effort`} className="model-route-setting-icon" role="img" aria-label={t('ChatPicker.reasoningEffort_373')} title={t('ChatPicker.reasoningEffort_373')}><BrainIcon /></span>
          <Segmented labelId={`${id}-effort`} value={effort ?? ''} options={efforts} disabled={disabled} onChange={onEffort} slide />
        </div>
      )}
      {single && (
        <div className="model-route-setting" data-tone="fast" data-on={current === single.value || undefined}>
          <span className="model-route-setting-icon" aria-hidden="true"><BoltIcon /></span>
          <span id={`${id}-tier`} className="model-route-setting-label">{single.label}</span>
          <Toggle labelId={`${id}-tier`} checked={current === single.value} disabled={disabled} title={single.description ?? undefined} onChange={(on) => onTier?.(on ? single.value : 'default')} />
        </div>
      )}
      {extra.length > 1 && (
        <div className="model-route-setting" data-tone="fast" data-on={(current !== 'default' && current !== '') || undefined}>
          <span id={`${id}-tier`} className="model-route-setting-icon" role="img" aria-label={t('AgentProfiles.speed')} title={t('AgentProfiles.speed')}><BoltIcon /></span>
          <Segmented labelId={`${id}-tier`} value={current} options={tiers} disabled={disabled} onChange={(next) => onTier?.(next)} />
        </div>
      )}
    </div>
  )
}

export function ModelRoutePicker({ agents = [], agent, onAgent, providers = [], provider, onProvider, closeOnProvider = false, accounts = [], account, onAccount, onManage, providersLocked = false, providerFixed = false, split = false, placeholder, models, model, resolvedModel, effort, tier, onModel, onEffort, onTier, defaultChoice = null, onDefault, disabled = false, title, tone, align = 'start', placement = 'below', size, onRefresh, refreshing = false, refreshFailed = false }: {
  // The agents the route may run on, each with its mark as icon, as a row above the rest; picking one
  // is the caller's to follow with its providers and models. A disabled one says why in description.
  agents?: readonly PickerOption[]
  agent?: string
  onAgent?: (agent: string) => void
  providers?: readonly PickerOption[]
  provider?: string
  onProvider?: (provider: string) => void
  // A switch the caller confirms and restarts for, as a running chat's: the menu goes first.
  closeOnProvider?: boolean
  // The agent's own signed-in accounts, when it has more than one: listed under the own-account
  // entry, '' following the active one. Only the entry whose value is '' takes them.
  accounts?: readonly PickerOption[]
  account?: string
  onAccount?: (account: string) => void
  // Where providers are managed, as a row below the list.
  onManage?: () => void
  // The route is fixed elsewhere (a role's, the caller's): the providers show but cannot be picked.
  providersLocked?: boolean
  // The provider is set elsewhere for good (a role's, a team's): a lock before its name, and locked.
  providerFixed?: boolean
  // The composer's toolbar: the agent, the model and the effort as buttons of their own.
  split?: boolean
  // What the button says while no model is known: the catalog loading, or the agent's own default.
  placeholder?: string
  models: readonly RouteModel[]
  model: string | null
  // What runs while nothing is picked; the button names it as the menu keeps the default checked.
  resolvedModel?: string | null
  effort: string | null
  tier?: string | null
  onModel: (model: string) => void
  onEffort: (effort: string) => void
  onTier?: (tier: string) => void
  defaultChoice?: ModelDefaultChoice | null
  onDefault?: () => void
  disabled?: boolean
  title?: string
  tone?: string
  align?: 'start' | 'end'
  placement?: 'above' | 'below'
  size?: PickerSize
  // Reads the agent's models again, from a button beside the list's heading.
  onRefresh?: () => void
  refreshing?: boolean
  refreshFailed?: boolean
}) {
  const locked = providersLocked || providerFixed
  // One entry is nothing to pick: no column, and the button does not name it.
  const railShown = providers.length > 1 || accounts.length > 0
  const running = models.find((each) => each.value === (resolvedModel ?? model))
  const efforts = running?.efforts ?? []
  const tiers = running?.tiers ?? []
  const ownAccount = (provider ?? '') === '' && account ? accounts.find((each) => each.value === account) : undefined
  // The agent's own account goes unnamed unless there are providers to tell it from.
  const providerName = railShown ? ownAccount?.label ?? (providers.length > 1 ? providers.find((each) => each.value === provider)?.label : undefined) : undefined
  const effortName = efforts.find((each) => each.value === effort)?.label
  const tierName = tier ? tiers.find((each) => each.value === tier)?.label : undefined
  const fast = Boolean(tier && tier !== 'default' && tier !== 'inherit' && tierName)
  const modelName = running?.label ?? placeholder ?? t('ChatPicker.defaultModel')
  const current = agents.find((each) => each.value === agent)
  const bolt = fast ? <BoltIcon /> : undefined
  const modelSpoken = [modelName, fast ? tierName : undefined].filter(Boolean).join(' · ')
  const routeMenu = (close: () => void) => (
    <div className="model-route">
      {agents.length > 0 && (
        <div className="model-route-agents" role="presentation">
          {agents.map((each) => (
            <button
              key={each.value}
              type="button"
              role="menuitemradio"
              aria-checked={each.value === agent}
              aria-label={each.label}
              title={each.description ? labelValue(each.label, each.description) : each.label}
              className="model-route-agent"
              disabled={each.disabled}
              onClick={() => { if (each.value !== agent) onAgent?.(each.value) }}
            >
              {each.icon}
              {each.level && each.level !== 'normal' && <span className="chat-picker-quota-dot model-route-agent-dot" data-level={each.level} aria-hidden="true" />}
            </button>
          ))}
          {current && <span className="model-route-agent-name">{current.label}</span>}
        </div>
      )}
      <div className="model-route-body">
      {railShown && (
        <div className="model-route-providers" role="presentation">
          <div className="model-route-rail">
            <div className="chat-picker-heading">{t('ModelRoutePicker.accountsAndProviders')}</div>
            {providers.map((each) => {
              const own = each.value === ''
              const checked = each.value === (provider ?? '')
              return (
                <Fragment key={each.value}>
                  <PickerItem option={locked ? { ...each, disabled: true } : each} checked={checked && (!own || accounts.length === 0)} onSelect={() => {
                    if (checked) return
                    if (closeOnProvider) close()
                    onProvider?.(each.value)
                  }} />
                  {own && accounts.map((one) => (
                    <div key={one.value} className="model-route-sub">
                      <PickerItem option={locked ? { ...one, disabled: true } : one} checked={checked && one.value === (account ?? '')} onSelect={() => {
                        if (!checked) onProvider?.('')
                        if (one.value !== (account ?? '')) onAccount?.(one.value)
                      }} />
                    </div>
                  ))}
                </Fragment>
              )
            })}
          </div>
          {onManage && !locked && (
            <>
              <div className="menu-separator" role="separator" />
              <button type="button" role="menuitem" className="menu-item" onClick={() => { close(); onManage() }}>{t('ProviderPicker.manage')}</button>
            </>
          )}
        </div>
      )}
      <div className="model-route-models" role="presentation">
        {models.length === 0 && placeholder ? <p className="menu-note model-route-empty">{placeholder}</p> : <RouteModels
          models={models}
          model={model}
          resolvedModel={resolvedModel}
          effort={effort}
          tier={tier}
          defaultChoice={defaultChoice}
          onDefault={onDefault && (() => { close(); onDefault() })}
          onModel={onModel}
          onEffort={onEffort}
          onTier={onTier}
          close={close}
          onRefresh={onRefresh}
          refreshing={refreshing}
          refreshFailed={refreshFailed}
        />}
      </div>
      </div>
    </div>
  )
  if (!split) {
    const parts = [providerName, modelName, effortName].filter((each): each is string => Boolean(each))
    return (
      <PickerShell
        label={t('ModelRoutePicker.label')}
        spoken={labelValue(t('ModelRoutePicker.label'), [current?.label, providerName, modelSpoken, effortName].filter(Boolean).join(' · '))}
        lead={current?.icon}
        tone={tone}
        disabled={disabled}
        title={title}
        align={align}
        placement={placement}
        size={size}
        menuWidth={railShown ? 560 : 340}
        kind="route"
        trail={bolt}
        flash={fast}
        value={<>{parts.map((part, index) => <Fragment key={index}>{index > 0 && <span className="chat-picker-suffix"> · </span>}{part}</Fragment>)}</>}
      >
        {routeMenu}
      </PickerShell>
    )
  }
  // No agent yet: its button asks for one, and there is no model to name.
  const unpicked = agents.length > 0 && !current
  const agentShown = agents.length > 0 || railShown
  return (
    <>
      {agentShown && (
        <PickerShell
          label={t('ModelRoutePicker.agentLabel')}
          spoken={labelValue(t('ModelRoutePicker.agentLabel'), [current?.label ?? placeholder, providerName].filter(Boolean).join(' · '))}
          lead={current?.icon}
          tone={tone}
          disabled={disabled}
          title={title}
          align={align}
          placement={placement}
          menuWidth={railShown ? 560 : 340}
          kind="route"
          value={current && !providerName ? <span className="chat-picker-agent-name">{current.label}</span> : providerName ? <>{providerFixed && <span className="chat-picker-icon" aria-hidden="true"><LockIcon /></span>}{providerName}</> : placeholder}
        >
          {routeMenu}
        </PickerShell>
      )}
      {!unpicked && (
        <PickerShell
          label={t('AgentModelPicker.model')}
          spoken={labelValue(t('AgentModelPicker.model'), modelName)}
          disabled={disabled}
          title={title}
          align={align}
          placement={placement}
          kind="route-model"
          value={modelName}
        >
          {(close) => (
            <div className="model-route model-route-models" role="presentation">
              {models.length === 0 ? <p className="menu-note model-route-empty">{placeholder ?? t('ChatPicker.defaultModel')}</p> : <RouteModels
                models={models}
                model={model}
                resolvedModel={resolvedModel}
                effort={effort}
                tier={tier}
                withEfforts={false}
                withTiers={false}
                defaultChoice={defaultChoice}
                onDefault={onDefault && (() => { close(); onDefault() })}
                onModel={onModel}
                onEffort={onEffort}
                onTier={onTier}
                close={close}
                onRefresh={onRefresh}
                refreshing={refreshing}
                refreshFailed={refreshFailed}
              />}
            </div>
          )}
        </PickerShell>
      )}
      {!unpicked && efforts.length > 0 && (
        <ChatPicker
          lead={<BrainIcon />}
          label={t('ChatPicker.reasoningEffort_373')}
          value={effort}
          placeholder={t('ChatOptionsBar.defaultEffort')}
          options={efforts}
          disabled={disabled}
          title={title}
          align={align}
          placement={placement}
          onChange={onEffort}
        />
      )}
      {!unpicked && tiers.length > 1 && <SpeedControl tiers={tiers} tier={tier} disabled={disabled} title={title} align={align} placement={placement} onTier={onTier} />}
    </>
  )
}

// The speed, beside the effort: with one tier besides Standard, a bolt lit while it is on, a click
// switching it; with more, their list. Switching to a faster tier plays the light once.
function SpeedControl({ tiers, tier, disabled, title, align, placement, onTier }: {
  tiers: readonly PickerOption[]
  tier?: string | null
  disabled: boolean
  title?: string
  align: 'start' | 'end'
  placement: 'above' | 'below'
  onTier?: (tier: string) => void
}) {
  const extra = tiers.filter((each) => each.value !== 'default')
  const single = tiers.length === 2 && extra.length === 1 ? extra[0] : undefined
  const current = tier ?? 'default'
  const on = single ? current === single.value : current !== 'default' && current !== 'inherit' && current !== ''
  const button = useRef<HTMLButtonElement>(null)
  const wasOn = useRef(on)
  useEffect(() => {
    const switchedOn = on && !wasOn.current
    wasOn.current = on
    const element = button.current
    if (!switchedOn || !element) return
    element.dataset.flash = ''
    const done = setTimeout(() => { delete element.dataset.flash }, 900)
    return () => {
      clearTimeout(done)
      delete element.dataset.flash
    }
  }, [on])
  if (!single) {
    return (
      <ChatPicker
        lead={<BoltIcon />}
        label={t('AgentProfiles.speed')}
        value={tier ?? null}
        placeholder={t('AgentProfiles.defaultSpeed')}
        options={tiers}
        tone={on ? 'fast' : undefined}
        disabled={disabled}
        title={title}
        align={align}
        placement={placement}
        onChange={(next) => onTier?.(next)}
      />
    )
  }
  const standard = tiers.find((each) => each.value === 'default')?.label ?? t('ModelRoutePicker.standard')
  const state = labelValue(t('AgentProfiles.speed'), on ? single.label : standard)
  return (
    <button
      ref={button}
      type="button"
      className="tool-button chat-speed-toggle"
      aria-pressed={on}
      aria-label={state}
      data-tooltip={[state, single.description].filter(Boolean).join(' · ')}
      title={title}
      data-tooltip-side="top"
      disabled={disabled}
      onClick={() => onTier?.(on ? 'default' : single.value)}
    >
      <BoltIcon />
    </button>
  )
}

// The models and, below them, what the one picked takes. A model a running agent has yet to confirm
// shows its efforts and speeds at once, which wait for it; held only while the menu is open.
function RouteModels({ models, model, resolvedModel, effort, tier, withEfforts = true, withTiers = true, defaultChoice, onDefault, onModel, onEffort, onTier, close, onRefresh, refreshing, refreshFailed }: {
  models: readonly RouteModel[]
  model: string | null
  resolvedModel?: string | null
  effort: string | null
  tier?: string | null
  // Off where the effort, or the speed, has a button of its own.
  withEfforts?: boolean
  withTiers?: boolean
  defaultChoice: ModelDefaultChoice | null
  onDefault?: () => void
  onModel: (model: string) => void
  onEffort: (effort: string) => void
  onTier?: (tier: string) => void
  close: () => void
  onRefresh?: () => void
  refreshing: boolean
  refreshFailed: boolean
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const switching = picked !== null && picked !== model ? picked : null
  const running = models.find((each) => each.value === (switching ?? resolvedModel ?? model))
  const efforts = withEfforts ? running?.efforts ?? [] : []
  const tiers = withTiers ? running?.tiers ?? [] : []
  return (
    <ChatModelMenu
      models={models}
      model={model}
      effort={effort}
      switching={switching}
      efforts={efforts}
      footer={<RouteSettings efforts={efforts} effort={effort} tiers={tiers} tier={tier} disabled={switching !== null} onEffort={onEffort} onTier={onTier} />}
      defaultChoice={defaultChoice}
      onDefault={onDefault}
      onPickModel={(option) => {
        const next = models.find((each) => each.value === option.value)
        if (!next?.efforts.length && !next?.tiers?.length) close()
        else setPicked(option.value)
        if (option.value !== model) onModel(option.value)
      }}
      onEffort={onEffort}
      onRefresh={onRefresh}
      refreshing={refreshing}
      refreshFailed={refreshFailed}
    />
  )
}
