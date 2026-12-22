import { getLanguage, t } from './i18n'

// How the stats pages write their numbers, in the interface language: one formatter per language.
function numberFormat(options: Intl.NumberFormatOptions): (value: number) => string {
  const formats = new Map<string, Intl.NumberFormat>()
  return (value) => {
    const language = getLanguage()
    let format = formats.get(language)
    if (!format) formats.set(language, format = new Intl.NumberFormat(language, options))
    return format.format(value)
  }
}
const COMPACT = numberFormat({ notation: 'compact', maximumFractionDigits: 1 })

export function durationText(ms: number | null): string {
  if (ms === null) return '—'
  const minutes = Math.round(ms / 60_000)
  if (minutes < 1) return t('statFormat.lessThan1Minute')
  if (minutes < 60) return t('chatTools.min', { minutes: minutes })
  const hours = Math.floor(minutes / 60)
  return minutes % 60 ? t('statFormat.hM', { hours: hours, value2: minutes % 60 }) : t('statFormat.h', { hours: hours })
}

const FINE_PERCENT = numberFormat({ style: 'percent', maximumFractionDigits: 1 })

// To a tenth of a point, for shares where 98% and 99% are not the same thing.
export const finePercent = (ratio: number) => FINE_PERCENT(ratio)
export const percent = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`
export const compact = (value: number) => COMPACT(value)
export const tokens = (value: number | null) => (value === null ? '—' : compact(value))
