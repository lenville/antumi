import type { ContextMenuParams, MenuItemConstructorOptions } from 'electron'
import type { NativeLabel } from '../native-text'

export type BrowserContextMenuLabels = (key: NativeLabel) => string

export type BrowserContextMenuActions = {
  openLink(url: string): void
  copyText(text: string): void
  navigate(step: 'back' | 'forward' | 'reload'): void
  edit(action: 'undo' | 'redo' | 'cut' | 'copy' | 'paste' | 'selectAll'): void
}

// The menu a right-click in a tab shows, as plain template items: what the page offers decides which
// appear. A link the user right-clicked on is theirs to open or copy; an editable page gets the
// editing tools; anywhere gets the page's own navigation back.
export function browserContextMenuTemplate(
  params: Pick<ContextMenuParams, 'linkURL' | 'pageURL' | 'isEditable' | 'selectionText' | 'editFlags'>,
  can: { back: boolean; forward: boolean },
  label: BrowserContextMenuLabels,
  actions: BrowserContextMenuActions
): MenuItemConstructorOptions[] {
  const items: MenuItemConstructorOptions[] = []
  const separator = () => items.push({ type: 'separator' })

  if (params.linkURL) {
    if (/^https?:\/\//i.test(params.linkURL)) {
      items.push({ label: label('Native.openLinkInNewTab'), click: () => actions.openLink(params.linkURL) })
    }
    items.push({ label: label('Native.copyLinkAddress'), click: () => actions.copyText(params.linkURL) })
    separator()
  }

  if (params.isEditable) {
    items.push({ label: label('Native.undo'), enabled: params.editFlags.canUndo, click: () => actions.edit('undo') })
    items.push({ label: label('Native.redo'), enabled: params.editFlags.canRedo, click: () => actions.edit('redo') })
    separator()
    items.push({ label: label('Native.cut'), enabled: params.editFlags.canCut, click: () => actions.edit('cut') })
    items.push({ label: label('Native.copy'), enabled: params.editFlags.canCopy, click: () => actions.edit('copy') })
    items.push({ label: label('Native.paste'), enabled: params.editFlags.canPaste, click: () => actions.edit('paste') })
    items.push({ label: label('Native.selectAll'), enabled: params.editFlags.canSelectAll, click: () => actions.edit('selectAll') })
    separator()
  } else if (params.selectionText.trim()) {
    items.push({ label: label('Native.copy'), click: () => actions.edit('copy') })
    separator()
  }

  items.push({ label: label('Native.back'), enabled: can.back, click: () => actions.navigate('back') })
  items.push({ label: label('Native.forward'), enabled: can.forward, click: () => actions.navigate('forward') })
  items.push({ label: label('Native.reload'), click: () => actions.navigate('reload') })
  if (/^https?:\/\//i.test(params.pageURL)) {
    items.push({ label: label('Native.copyPageAddress'), click: () => actions.copyText(params.pageURL) })
  }

  return items
}
