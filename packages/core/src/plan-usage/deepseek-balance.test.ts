import { afterEach, expect, it, vi } from 'vitest'
import { MODEL_PROVIDER_PRESETS, ProviderPlanUsage, type ModelProvider } from '@antumi/protocol'
import { PLAN_USAGE_READERS, PlanUsageService } from './index'
import { readDeepSeekBalance } from './deepseek-balance'

const preset = MODEL_PROVIDER_PRESETS.deepseek
const provider: ModelProvider = {
  id: 'deepseek-1', name: preset.name, preset: 'deepseek', anthropic: preset.anthropic, openai: preset.openai,
  models: [...preset.models], defaultModel: preset.defaultModel, smallModel: preset.smallModel, agents: [],
  hasKey: true, revision: 1, createdAt: 0, updatedAt: 0
}
const cny = { currency: 'CNY', total_balance: '38.5600', topped_up_balance: '30.00', granted_balance: '8.5600' }
const usd = { currency: 'USD', total_balance: '0.00', topped_up_balance: '0.00', granted_balance: '0.00' }
afterEach(() => { vi.unstubAllGlobals() })

it('reads the official wallet and keeps the last amounts and timestamp after a failed refresh', async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ is_available: true, balance_infos: [cny, usd] }))
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
  vi.stubGlobal('fetch', fetch)
  let now = 1000
  const service = new PlanUsageService(PLAN_USAGE_READERS, () => [{ provider, apiKey: 'test-key', identity: 'a' }], () => {}, () => now)
  service.start()
  try {
    await service.refresh()
    expect(fetch).toHaveBeenCalledWith('https://api.deepseek.com/user/balance', expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer test-key' }), redirect: 'error'
    }))
    const first = ProviderPlanUsage.parse(service.get(provider.id))
    expect(first).toEqual({
      status: 'ok', plan: null, windows: [], updatedAt: 1000, error: null,
      wallet: { balance: '¥38.5600 · $0.00', toppedUp: '¥30.00 · $0.00', granted: '¥8.5600 · $0.00', hasCredits: true, unlimited: false }
    })
    now += 60_000
    await service.refresh()
    expect(service.get(provider.id)).toEqual({ ...first, status: 'error', error: 'auth-expired' })
  } finally {
    await service.stop()
  }
})

it('preserves a reported zero even when the account cannot make calls', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ is_available: false, balance_infos: [usd] }))
  expect(await readDeepSeekBalance(provider, 'key')).toMatchObject({ wallet: { hasCredits: false, balance: '$0.00' } })
})

it.each([
  { infos: [] },
  { infos: [{ ...cny, total_balance: '' }] },
  { infos: [{ ...cny, currency: 'unknown' }] }
])('rejects an invalid reading %#', async ({ infos }) => {
  vi.stubGlobal('fetch', async () => Response.json({ is_available: true, balance_infos: infos }))
  await expect(readDeepSeekBalance(provider, 'key')).rejects.toMatchObject({ code: 'request-failed' })
})

it('never sends the key to another host or registers a reader for custom providers', async () => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  expect(PLAN_USAGE_READERS.custom).toBeUndefined()
  const anthropic = { auth: 'auth_token' as const, env: {}, baseUrl: 'https://api.deepseek.com.example.org/anthropic' }
  await expect(readDeepSeekBalance({ ...provider, anthropic }, 'key')).rejects.toMatchObject({ code: 'request-failed' })
  expect(fetch).not.toHaveBeenCalled()
})
