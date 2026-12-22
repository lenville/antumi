import type { ReactNode } from 'react'
import { t } from '../i18n'
import type { AgentKind } from '@antumi/protocol'

export type DraftAgentCard = {
  kind: AgentKind
  name: string
  fullName: string
  icon: ReactNode
  recommended: boolean
  // On the card's bottom edge: how much of its quota is used, or the provider it runs on.
  tag: string | null
  level: 'normal' | 'warning' | 'critical'
  note: string | null
}

// A new conversation's agents, one square each in a row. Picking one is picking it in the composer's
// route picker: both read the draft's agent.
export function DraftAgentCards({ cards, agent, disabled, onPick }: {
  cards: readonly DraftAgentCard[]
  agent: AgentKind | null
  disabled: boolean
  onPick: (kind: AgentKind) => void
}) {
  return (
    <div className="chat-draft-agents" role="radiogroup" aria-label={t('AgentPicker.chooseAgent')}>
      {cards.map((card) => {
        const note = [card.fullName !== card.name ? card.fullName : null, card.note].filter(Boolean).join(' · ')
        return (
          <button
            key={card.kind}
            type="button"
            role="radio"
            aria-checked={agent === card.kind}
            aria-label={[card.fullName, card.recommended ? t('AgentPicker.recommended') : null, card.note].filter(Boolean).join(', ')}
            className="chat-draft-agent"
            data-level={card.level}
            data-tooltip={note || undefined}
            disabled={disabled}
            onClick={() => onPick(card.kind)}
          >
            {card.recommended && <span className="agent-recommended">{t('AgentPicker.recommended')}</span>}
            {card.icon}
            <span className="chat-draft-agent-name">{card.name}</span>
            {card.tag && <span className="chat-draft-agent-tag">{card.tag}</span>}
          </button>
        )
      })}
    </div>
  )
}
