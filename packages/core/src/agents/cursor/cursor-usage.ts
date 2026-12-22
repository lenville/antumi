import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { z } from 'zod'
import type { UsageWindow } from '@antumi/protocol'
import { fetchUsageJson, parseJson, type UsageReading } from '../../usage-source'

// What the Cursor CLI's own /usage asks: Connect RPC with a JSON body, on the CLI's access token.
const DASHBOARD_URL = 'https://api2.cursor.sh/aiserver.v1.DashboardService'
const KEYCHAIN_SERVICE = 'cursor-access-token'
const KEYCHAIN_ACCOUNT = 'cursor-user'
const KEYCHAIN_TIMEOUT_MS = 5_000
const WEEK_MINUTES = 7 * 24 * 60
const MONTH_MINUTES = 30 * 24 * 60
// A billed month is 28–31 days; a weekly pool is seven. Anything in between is not a stated length.
const WEEK_TOLERANCE_MINUTES = 24 * 60
const MONTH_TOLERANCE_MINUTES = 3 * 24 * 60

const execFileAsync = promisify(execFile)

type IncludedPeriod = Extract<UsageWindow['kind'], 'weekly' | 'monthly'>

// macOS keeps the Cursor CLI's login in the keychain; elsewhere, or when told to, it uses auth.json.
export async function readCursorAccessToken(): Promise<string | null> {
  if (process.platform === 'darwin') {
    try {
      const { stdout } = await execFileAsync('security', ['find-generic-password', '-s', KEYCHAIN_SERVICE, '-a', KEYCHAIN_ACCOUNT, '-w'], {
        timeout: KEYCHAIN_TIMEOUT_MS
      })
      if (stdout.trim()) {
        return stdout.trim()
      }
    } catch {
      // No keychain item: the CLI may be keeping its login in the file instead.
    }
  }
  const dir = process.platform === 'darwin' ? path.join(os.homedir(), '.cursor') : path.join(process.env.XDG_CONFIG_HOME ?? path.join(os.homedir(), '.config'), 'cursor')
  const file = z.object({ accessToken: z.string().min(1) }).safeParse(parseJson(await readFile(path.join(dir, 'auth.json'), 'utf8').catch(() => null)))
  return file.success ? file.data.accessToken : null
}

const Millis = z.union([z.string(), z.number()]).nullish().transform((value) => {
  const numeric = Number(value)
  return value !== null && value !== undefined && value !== '' && Number.isFinite(numeric) ? numeric : null
})
const Percent = z.number().nullish().catch(null)

const PeriodUsage = z.object({
  billingCycleStart: Millis.catch(null),
  billingCycleEnd: Millis.catch(null),
  planUsage: z.object({ totalPercentUsed: Percent, apiPercentUsed: Percent }).nullish().catch(null)
})

// Each field on its own: a change to one leaves the others readable.
const PlanInfo = z.object({
  planInfo: z.object({
    planName: z.string().min(1).nullish().catch(null),
    includedUsagePeriod: z.union([z.string(), z.number()]).nullish().catch(null),
    includedUsageResetsAt: Millis.catch(null)
  }).nullish().catch(null)
})

// The enum may arrive as its number or its name, prefixed or not. 2 is weekly in Cursor's own replies.
function periodFromPlan(value: unknown): IncludedPeriod | null {
  if (value === 2) return 'weekly'
  if (typeof value !== 'string') return null
  const name = value.trim().toUpperCase()
  if (name === 'INCLUDED_USAGE_PERIOD_WEEKLY' || name === 'WEEKLY') return 'weekly'
  if (name === 'INCLUDED_USAGE_PERIOD_MONTHLY' || name === 'MONTHLY') return 'monthly'
  return null
}

function periodFromMinutes(minutes: number | null): IncludedPeriod | null {
  if (minutes === null) return null
  if (Math.abs(minutes - WEEK_MINUTES) <= WEEK_TOLERANCE_MINUTES) return 'weekly'
  if (Math.abs(minutes - MONTH_MINUTES) <= MONTH_TOLERANCE_MINUTES) return 'monthly'
  return null
}

// Cursor's money amounts no longer add up to its progress (a plan shows its included spend all used
// at 9%): the percentages are what Cursor itself shows, so only they are read. Total covers every
// model; API is the share of it for models picked by name rather than Auto.
export function parseCursorUsage(body: unknown, plan: unknown = null): UsageWindow[] {
  const parsed = PeriodUsage.safeParse(body)
  if (!parsed.success || !parsed.data.planUsage) {
    return []
  }
  const { billingCycleStart: start, billingCycleEnd: end, planUsage } = parsed.data
  const minutes = start !== null && end !== null && end > start ? Math.round((end - start) / 60_000) : null
  const info = PlanInfo.safeParse(plan).data?.planInfo
  // What the plan states wins, then the window's length; with neither, a month as plans had before.
  const kind = periodFromPlan(info?.includedUsagePeriod) ?? periodFromMinutes(minutes) ?? 'monthly'
  const windowMinutes = minutes ?? (kind === 'weekly' ? WEEK_MINUTES : MONTH_MINUTES)
  const resetsAt = kind === 'weekly' ? info?.includedUsageResetsAt ?? end : end
  const window = (model: string | null, percent: number | null | undefined): UsageWindow[] =>
    percent === null || percent === undefined ? [] : [{ kind, model, usedPercent: Math.min(100, Math.max(0, percent)), windowMinutes, resetsAt }]
  return [...window(null, planUsage.totalPercentUsed), ...window('API', planUsage.apiPercentUsed)]
}

export function parseCursorPlan(body: unknown): string | null {
  return PlanInfo.safeParse(body).data?.planInfo?.planName ?? null
}

export async function readCursorUsage(): Promise<UsageReading> {
  const token = await readCursorAccessToken()
  if (!token) {
    return { signedIn: false }
  }
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Connect-Protocol-Version': '1' }
  const [usage, plan] = await Promise.all([
    fetchUsageJson(`${DASHBOARD_URL}/GetCurrentPeriodUsage`, headers, '{}', undefined, 'cursor'),
    // The plan's name and included period are niceties: the numbers stand without them.
    fetchUsageJson(`${DASHBOARD_URL}/GetPlanInfo`, headers, '{}', undefined, 'cursor').catch(() => null)
  ])
  return { signedIn: true, windows: parseCursorUsage(usage, plan), plan: parseCursorPlan(plan) }
}
