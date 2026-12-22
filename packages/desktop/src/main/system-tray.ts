import { join } from 'node:path'
import type { CloseBehavior, CloseConfirmResponse } from '../shared/close-behavior'
import { nativeText } from './native-text'

export function trayIconPath(options: {
  packaged: boolean; resourcesPath: string; mainDir: string; platform: NodeJS.Platform; exists: (path: string) => boolean
}): string | null {
  const folder = options.packaged ? join(options.resourcesPath, 'icons') : join(options.mainDir, '../../build')
  const names = options.platform === 'win32' ? ['icon-win.ico', 'icon-win.png'] : ['icon-win.png']
  return names.map((name) => join(folder, name)).find(options.exists) ?? null
}

export function trayMenuTemplate(language: string, actions: { onShow: () => void; onQuit: () => void }) {
  return [
    { label: nativeText(language, 'Native.show'), click: actions.onShow },
    { type: 'separator' as const },
    { label: nativeText(language, 'Native.quitAntumi'), click: actions.onQuit }
  ]
}

interface CloseActions {
  getBehavior(): CloseBehavior
  setBehavior(behavior: CloseBehavior): Promise<void>
  hideWindow(): void
  revealWindow(): void
  quitApp(): void
  requestRendererConfirm(): boolean
  fallbackNativeConfirm(): Promise<CloseConfirmResponse>
  isAppQuitting(): boolean
  isTrayActive(): boolean
  onBehaviorChanged(behavior: CloseBehavior): void
}

export class WindowCloseController {
  private prompt: object | null = null

  constructor(private readonly actions: CloseActions) {}

  async handleClose(event: { preventDefault(): void }): Promise<void> {
    const a = this.actions
    if (a.isAppQuitting() || !a.isTrayActive()) return
    event.preventDefault()
    const behavior = a.getBehavior()
    if (behavior === 'tray') { a.hideWindow(); return }
    if (behavior === 'quit') { a.quitApp(); return }
    a.revealWindow()
    if (this.prompt) return
    const prompt = {}
    this.prompt = prompt
    if (a.requestRendererConfirm()) return
    try {
      const response = await a.fallbackNativeConfirm()
      // A reload or quit invalidates the old dialog, even if another prompt has since opened.
      if (this.prompt === prompt) await this.resolveConfirm(response)
    } finally {
      if (this.prompt === prompt) this.cancelPrompt()
    }
  }

  async resolveConfirm(response: CloseConfirmResponse): Promise<void> {
    if (!this.prompt) return
    this.prompt = null
    if (response.action === 'cancel') return
    if (response.remember) {
      await this.actions.setBehavior(response.action)
      this.actions.onBehaviorChanged(response.action)
    }
    if (response.action === 'tray') this.actions.hideWindow()
    else this.actions.quitApp()
  }

  cancelPrompt(): void { this.prompt = null }
}
