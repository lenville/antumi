import { useEffect, useId, useRef, useState } from 'react'
import { MAX_WEBHOOKS, WebhookContent, WebhookKind, WebhookPlatform, WebhookSave, type Webhook } from '@antumi/protocol'
import { useOccludesBrowser } from '../browser-occlusion'
import { askConfirm } from '../confirm-dialog'
import { perform, useCore } from '../core-store'
import { t } from '../i18n'
import { dayAndTime } from '../labels'
import { PushRow, useMobileStatus } from './MobileSettings'
import { SettingsGroup, SettingsRow, Toggle } from './SettingsControls'
import { BellIcon, CloseIcon, PlusIcon } from './icons'

export function WebhookSettings() {
  const rpc = useCore((s) => s.rpc)
  const [list, setList] = useState<Webhook[]>([])
  const [editing, setEditing] = useState<Webhook | 'new' | null>(null)
  const [status, setStatus] = useMobileStatus(!!rpc?.features.includes('mobile'))
  useEffect(() => {
    if (!rpc) return
    let initial = true
    const off = rpc.on('webhooks.changed', ({ webhooks }) => { initial = false; setList(webhooks) })
    void perform((client) => client.call('webhooks.list', {})).then((hooks) => { if (initial && hooks) setList(hooks) })
    return () => { initial = false; off() }
  }, [rpc])

  return <>
    <SettingsGroup>
      <SettingsRow label={t('Webhook.tab')} description={list.length >= MAX_WEBHOOKS ? t('Webhook.limit') : t('Webhook.privacy')}
        control={() => <button type="button" className="button" disabled={list.length >= MAX_WEBHOOKS} onClick={() => setEditing('new')}>
          <PlusIcon />{t('Webhook.add')}
        </button>} />
      {list.map((hook) => <WebhookRow key={hook.id} hook={hook} edit={() => setEditing(hook)} />)}
    </SettingsGroup>
    {status && <SettingsGroup title={t('MobileSettings.push')} icon={<BellIcon />}>
      <PushRow status={status} onStatus={(next) => next && setStatus(next)} />
    </SettingsGroup>}
    {editing && <WebhookDialog hook={editing === 'new' ? undefined : editing} close={() => setEditing(null)} />}
  </>
}

function WebhookRow({ hook, edit }: { hook: Webhook; edit: () => void }) {
  const { id, name, platform, paused, last } = hook
  const [testing, setTesting] = useState(false)

  async function remove() {
    if (await askConfirm({ message: t('Webhook.confirm', { name }), confirm: t('Webhook.delete'), danger: true })) {
      await perform((rpc) => rpc.call('webhooks.delete', { id }))
    }
  }
  const result = last && [dayAndTime(last.at), last.status && `HTTP ${last.status}`, last.code === undefined ? '' : String(last.code),
    t(`Webhook.result.${last.reason}`)].filter(Boolean).join(' · ')
  const platformName = t(`Webhook.platform.${platform}`)
  return <SettingsRow label={`${name} · ${platformName}`}
    description={<span aria-live="polite">
      {paused ? <strong className="webhook-warning">{t('Webhook.paused')} </strong> : !hook.enabled && t('Webhook.off') + ' '}
      {result ?? t('Webhook.never')}
    </span>}
    control={() => <div className="webhook-actions">
      {paused
        ? <button className="button" onClick={() => void perform((rpc) => rpc.call('webhooks.resume', { id }))}>{t('Webhook.resume')}</button>
        : <button className="button" disabled={testing || !hook.hasUrl} onClick={async () => {
          setTesting(true)
          await perform((rpc) => rpc.call('webhooks.test', { id }))
          setTesting(false)
        }}>{testing ? t('Webhook.queued') : t('Webhook.test')}</button>}
      <button className="button" onClick={edit}>{t('Webhook.edit')}</button>
      <button className="button ghost" onClick={() => void remove()}>{t('Webhook.delete')}</button>
    </div>} />
}

function WebhookDialog({ hook, close }: { hook?: Webhook; close: () => void }) {
  useOccludesBrowser()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const enabledId = useId()
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  const [platform, setPlatform] = useState<WebhookPlatform>(hook?.platform ?? 'dingtalk')
  const [name, setName] = useState(hook?.name ?? '')
  const [url, setUrl] = useState('')
  const [secret, setSecret] = useState('')
  const [clear, setClear] = useState(false)
  const [enabled, setEnabled] = useState(hook?.enabled ?? true)
  const [content, setContent] = useState<WebhookContent>(hook?.content ?? 'title')
  const [kinds, setKinds] = useState(() => hook?.kinds ?? WebhookSave.shape.kinds.parse(undefined))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const stored = hook?.platform === platform
  const signing = platform !== 'slack' && platform !== 'wecom'
  const needsUrl = !stored || !hook.hasUrl

  async function save() {
    setBusy(true)
    const result = await perform((rpc) => rpc.call('webhooks.save', {
      id: hook?.id, platform, name: name.trim(), enabled, content, kinds,
      url: url.trim() || undefined, secret: clear ? null : secret.trim() || undefined
    }), setError)
    if (result) close()
    else setBusy(false)
  }

  return <dialog className="modal webhook-dialog" ref={dialog} aria-labelledby={titleId}
    onCancel={(event) => { event.preventDefault(); if (!busy) close() }}>
    <form className="modal-body" onSubmit={(event) => { event.preventDefault(); if (!busy) void save() }}>
      <header className="modal-header">
        <h2 id={titleId}>{hook ? t('Webhook.editTitle') : t('Webhook.add')}</h2>
        <button type="button" className="icon-button modal-close" aria-label={t('Webhook.cancel')} disabled={busy} onClick={close}><CloseIcon /></button>
      </header>
      <div className="webhook-fields">
        <label className="modal-field">{t('Webhook.platform')}
          <select className="input" value={platform} onChange={(event) => {
            setPlatform(WebhookPlatform.parse(event.target.value))
            setUrl(''); setSecret(''); setClear(false); setError('')
          }}>
            {WebhookPlatform.options.map((value) => <option key={value} value={value}>{t(`Webhook.platform.${value}`)}</option>)}
          </select>
        </label>
        {platform === 'dingtalk' && <span className="modal-label">{t('Webhook.dingLimit')}</span>}
        <label className="modal-field">{t('Webhook.name')}
          <input className="input" required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="modal-field">{t('Webhook.url')}
          <input className="input" type="password" autoComplete="off" required={needsUrl} maxLength={2048} value={url}
            placeholder={needsUrl ? 'https://…' : t('Webhook.stored')} onChange={(event) => setUrl(event.target.value)} />
        </label>
        {signing && <>
          <label className="modal-field">{t('Webhook.secret')}
            <input className="input" type="password" autoComplete="off" maxLength={512} value={secret} disabled={clear}
              placeholder={stored && hook.hasSecret && !clear ? t('Webhook.stored') : ''} onChange={(event) => setSecret(event.target.value)} />
          </label>
          {stored && hook.hasSecret && <label><input type="checkbox" checked={clear} onChange={(event) => { setSecret(''); setClear(event.target.checked) }} /> {t('Webhook.clear')}</label>}
        </>}
        <fieldset className="webhook-kinds">
          <legend>{t('Webhook.kinds')}</legend>
          {WebhookKind.options.map((kind) => <label key={kind}>
            <input type="checkbox" checked={kinds.includes(kind)} onChange={(event) =>
              setKinds(event.target.checked ? [...kinds, kind] : kinds.filter((entry) => entry !== kind))} /> {t(`Webhook.kind.${kind}`)}
          </label>)}
        </fieldset>
        <label className="modal-field">{t('Webhook.content')}
          <select className="input" value={content} onChange={(event) => setContent(WebhookContent.parse(event.target.value))}>
            {WebhookContent.options.map((value) => <option key={value} value={value}>{t(`Webhook.content.${value}`)}</option>)}
          </select>
        </label>
        <span className="modal-label">{t('Webhook.privacy')}</span>
        <div className="webhook-actions">
          <span id={enabledId}>{t('Webhook.enabled')}</span>
          <Toggle labelId={enabledId} checked={enabled} onChange={setEnabled} />
          {hook?.paused && <span className="webhook-warning">{t('Webhook.paused')}</span>}
        </div>
      </div>
      {error && <p className="modal-error" role="alert">{error}</p>}
      <footer className="modal-footer">
        <button type="button" className="button ghost" disabled={busy} onClick={close}>{t('Webhook.cancel')}</button>
        <button className="button primary" disabled={busy || !name.trim() || (needsUrl && !url.trim())}>{t('Webhook.save')}</button>
      </footer>
    </form>
  </dialog>
}
