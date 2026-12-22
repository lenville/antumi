import { createHmac } from 'node:crypto'
import type { WebhookPlatform, WebhookResult } from '@antumi/protocol'
import type { PublicResponse } from './public-post'

// Match the raw endpoint: URL normalizes dot segments, empty userinfo and fragments.
const endpoints = {
  dingtalk: /^https:\/\/oapi\.dingtalk\.com(?::443)?\/robot\/send\?access_token=[\w-]+$/,
  feishu: /^https:\/\/open\.feishu\.cn(?::443)?\/open-apis\/bot\/v2\/hook\/[\w-]+$/,
  lark: /^https:\/\/open\.larksuite\.com(?::443)?\/open-apis\/bot\/v2\/hook\/[\w-]+$/,
  wecom: /^https:\/\/qyapi\.weixin\.qq\.com(?::443)?\/cgi-bin\/webhook\/send\?key=[\w-]+$/,
  slack: /^https:\/\/hooks\.slack\.com(?::443)?\/services\/[\w-]+\/[\w-]+\/[\w-]+$/
}

export const webhookUrl = (platform: WebhookPlatform, url: string) => endpoints[platform].test(url)
export const webhookGap = (platform: WebhookPlatform) => platform === 'dingtalk' || platform === 'wecom' ? 3000 : 1000

// Plain text can still be auto-linked or parsed for @ mentions by the recipient.
function escapeText(platform: WebhookPlatform, text: string): string {
  const plain = text.replaceAll('@', '＠').replaceAll('<', '＜').replaceAll('>', '＞')
    .replaceAll('[', '［').replaceAll(']', '］').replaceAll('://', '：//')
    .replace(/(?<=[\w-])\.(?=[a-z])/gi, '·')
  if (platform === 'feishu' || platform === 'lark') return plain
  return plain.replaceAll('&', '＆').replaceAll('`', '｀').replaceAll('*', '＊').replaceAll('_', '＿').replaceAll('~', '～')
}

export function webhookRequest(platform: WebhookPlatform, endpoint: string, secret: string | undefined, message: string, now: number) {
  const url = new URL(endpoint)
  const text = escapeText(platform, message)
  switch (platform) {
    case 'dingtalk': {
      if (secret) {
        const sign = createHmac('sha256', secret).update(`${now}\n${secret}`).digest('base64')
        url.searchParams.set('timestamp', String(now))
        url.searchParams.set('sign', sign)
      }
      return { url, body: { msgtype: 'markdown', markdown: { title: text.split('\n')[0], text: text.replaceAll('\n', '\n\n') } } }
    }
    case 'feishu':
    case 'lark': {
      const timestamp = String(Math.floor(now / 1000))
      const sign = secret && createHmac('sha256', `${timestamp}\n${secret}`).digest('base64')
      return { url, body: { msg_type: 'text', content: { text }, ...(sign ? { timestamp, sign } : {}) } }
    }
    case 'wecom': return { url, body: { msgtype: 'markdown', markdown: { content: text } } }
    case 'slack': return { url, body: { text } }
  }
}

function retryDelay(value: string | undefined, now: number, fallback: number): number {
  if (!value) return fallback
  const ms = /^\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - now
  return Number.isFinite(ms) && ms >= 0 ? Math.min(ms, 2_147_483_647) : fallback
}

// Never relay platform text. It can quote the signed URL, the message, or the key.
export function webhookResult(platform: WebhookPlatform, response: PublicResponse | null | false, at: number): {
  result: WebhookResult
  retryMs?: number
} {
  if (!response) return { result: { at, reason: 'network' } }
  const { status, body, retryAfter } = response
  const feishu = platform === 'feishu' || platform === 'lark'
  let code: number | undefined
  let message = ''
  if (platform !== 'slack') {
    try {
      const data = JSON.parse(body)
      const value = feishu ? data.code : data.errcode
      if (Number.isSafeInteger(value)) code = value
      const detail = feishu ? data.msg : data.errmsg
      if (typeof detail === 'string') message = detail
    } catch { /* Unexpected response. */ }
  }
  const base = { at, status, code }
  if (status === 200 && (platform === 'slack' ? body.trim() === 'ok' : code === 0)) {
    return { result: { ...base, reason: 'sent' } }
  }
  if (status >= 300 && status < 400) return { result: { ...base, reason: 'rejected' } }
  if (status === 429 || (platform === 'dingtalk' && (code === 410100 || code === 130101)) ||
      (platform === 'wecom' && (code === 45009 || code === 45033)) ||
      (feishu && (code === 11232 || code === 99991400))) {
    return { result: { ...base, reason: 'limited' }, retryMs: retryDelay(retryAfter, at, platform === 'dingtalk' ? 600_000 : 60_000) }
  }
  const reason = (feishu && code === 19021) || /sign(?:ature)? (?:not match|error|invalid)|签名|加签/i.test(message) ? 'signature'
    : (feishu && code === 19024) || /keyword|关键词|关键字/i.test(message) ? 'keyword'
    : (platform === 'wecom' && code === 93000) || (platform === 'dingtalk' && code === 300005) || (feishu && code === 19001) ||
      status === 404 || status === 410 ? 'address' : 'rejected'
  return { result: { ...base, reason } }
}
