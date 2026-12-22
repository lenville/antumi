import { startLanguage, t } from './i18n'
import { usePreferences } from './preferences'
import { nativeLanguageName } from '../../shared/ui-languages'

// The interface language setting's choices: following the system, then each offered language,
// named in that language.
export function languageOptions<T extends string>(offered: readonly T[]): Array<{ value: 'system' | T; label: string }> {
  return [{ value: 'system', label: t('SettingsPage.system') }, ...offered.map((tag) => ({ value: tag, label: nativeLanguageName(tag) }))]
}

// Each window follows the same saved preference and resolves system changes independently.
export function startUiLanguage(): () => void {
  const apply = () => startLanguage(usePreferences.getState().language)
  apply()
  const unsubscribe = usePreferences.subscribe((next, previous) => {
    if (next.language !== previous.language) apply()
  })
  window.addEventListener('languagechange', apply)
  return () => {
    unsubscribe()
    window.removeEventListener('languagechange', apply)
  }
}
