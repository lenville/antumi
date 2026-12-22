import { describe, expect, it } from 'vitest'
import { applicationMenu } from './application-menu'
import { addNativeText, hasNativeText, loadNativeText, nativeText } from './native-text'
import { trayMenuTemplate } from './system-tray'

// A few Portuguese strings that do not ship, so the test never depends on a real translation.
addNativeText('pt-BR', () => import('../fixtures/locales/pt-BR.json').then((module) => module.default.Native))

describe('native text', () => {
  it('loads a language that is not bundled, falling back to English for what it lacks', async () => {
    expect(hasNativeText('pt-BR')).toBe(true)
    expect(hasNativeText('xx')).toBe(false)
    expect(nativeText('pt-BR', 'Native.file')).toBe('File')
    await loadNativeText('pt-BR')
    const menu = applicationMenu('pt-BR', 'win32')
    expect(menu.map((item) => item.label).slice(0, 2)).toEqual(['Arquivo', 'Edit'])
    expect(trayMenuTemplate('pt-BR', { onShow: () => {}, onQuit: () => {} }).map((item) => 'label' in item ? item.label : null)).toEqual(['Mostrar o Antumi', null, 'Sair do Antumi'])
  })
})
