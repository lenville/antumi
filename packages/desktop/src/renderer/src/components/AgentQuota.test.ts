import { describe, expect, it } from 'vitest'
import type { QuotaVerdict, UsageWindow } from '@antumi/protocol'
import { quotaTag } from './AgentQuota'

const window = (kind: UsageWindow['kind'], usedPercent: number, model: string | null = null): UsageWindow => ({ kind, model, usedPercent, windowMinutes: 1, resetsAt: null })
const verdict = (state: QuotaVerdict['state'], tightest: UsageWindow | null): QuotaVerdict => ({ state, window: tightest, stale: false })

describe('quotaTag', () => {
  it('names the window and how much is used, or left', () => {
    expect(quotaTag(verdict('ok', window('weekly', 57.4)), 'used')).toBe('本周 57%')
    expect(quotaTag(verdict('tight', window('session', 86)), 'used')).toBe('5h 86%')
    expect(quotaTag(verdict('ok', window('session', 86)), 'remaining')).toBe('5h 14%')
  })

  it('leaves the model a window is for to the tooltip', () => {
    expect(quotaTag(verdict('ok', window('weekly', 40, 'Opus')), 'used')).toBe('本周 40%')
  })

  it('says a used up window so, and nothing where the usage is unknown', () => {
    expect(quotaTag(verdict('exhausted', window('session', 100)), 'used')).toBe('已用完')
    expect(quotaTag(verdict('ok', null), 'used')).toBeNull()
  })
})
