import { z } from 'zod'
import { UsageFetchError } from '../usage-source'
import { fetchPlanJson, planOrigin, type PlanUsageReader } from './plan-usage-reader'

const amount = z.string().regex(/^-?\d+(?:\.\d+)?$/)
const Balance = z.object({
  is_available: z.boolean(),
  balance_infos: z.array(z.object({
    currency: z.enum(['CNY', 'USD']),
    total_balance: amount,
    topped_up_balance: amount,
    granted_balance: amount
  })).min(1)
})

export const readDeepSeekBalance: PlanUsageReader = async (provider, apiKey) => {
  const origin = planOrigin(provider, { 'api.deepseek.com': 'https://api.deepseek.com' })
  const response = await fetchPlanJson(provider, `${origin}/user/balance`, { Authorization: `Bearer ${apiKey}` })
  if (!response.ok) throw new UsageFetchError('request-failed', `DeepSeek answered ${response.status}`)
  const body = Balance.safeParse(response.body)
  if (!body.success) throw new UsageFetchError('request-failed', 'Unrecognized DeepSeek balance')

  // Keep the service's precision and each currency separate, even for a depleted account.
  const money = (field: 'total_balance' | 'topped_up_balance' | 'granted_balance') =>
    body.data.balance_infos.map((info) => (info.currency === 'CNY' ? '¥' : '$') + info[field]).join(' · ')
  return {
    windows: [], plan: null,
    wallet: {
      balance: money('total_balance'), hasCredits: body.data.is_available, unlimited: false,
      toppedUp: money('topped_up_balance'), granted: money('granted_balance')
    }
  }
}
