import { expect, it } from 'vitest'
import { WebhookPlatform } from '@antumi/protocol'
import { webhookRequest, webhookResult, webhookUrl } from './webhook-platforms'

const urls = {
  dingtalk: 'https://oapi.dingtalk.com/robot/send?access_token=token',
  feishu: 'https://open.feishu.cn/open-apis/bot/v2/hook/id-1',
  lark: 'https://open.larksuite.com/open-apis/bot/v2/hook/id-1',
  wecom: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=id-1',
  slack: 'https://hooks.slack.com/services/T123/B123/abc'
}
const now = 1700000000123
it.each(WebhookPlatform.options)('accepts only canonical %s endpoints', (platform) => {
  const url = urls[platform]
  const host = new URL(url).hostname
  expect(webhookUrl(platform, url)).toBe(true)
  expect(webhookUrl(platform, url.replace(host, host + ':443'))).toBe(true)
  for (const other of WebhookPlatform.options) if (platform !== other) expect(webhookUrl(platform, urls[other])).toBe(false)
  for (const bad of ['127.0.0.1', host + ':444', host + '.example.org', 'user:pass@' + host, '@' + host, host + '/x/..']) {
    expect(webhookUrl(platform, url.replace(host, bad))).toBe(false)
  }
  for (const bad of [url.replace('https:', 'http:'), url + '#', url + '&sign=x', url.replace(/[\w-]+$/, '')]) {
    expect(webhookUrl(platform, bad)).toBe(false)
  }
})

it('signs DingTalk with milliseconds and URL-encodes the base64 digest', () => {
  const request = webhookRequest('dingtalk', urls.dingtalk, 'SECdemo', 'hello', now)
  expect(request.url.search).toBe('?access_token=token&timestamp=1700000000123&sign=NhbevkDbYRW2yKX6TyqwoJP0bHe5xpu5AApi0R446wU%3D')
  expect(request.body).toEqual({ msgtype: 'markdown', markdown: { title: 'hello', text: 'hello' } })
})
it.each(['feishu', 'lark'] as const)('signs the empty string with seconds and the secret for %s', (platform) => {
  const unsigned = { msg_type: 'text', content: { text: 'hello' } }
  expect(webhookRequest(platform, urls[platform], 'SECdemo', 'hello', now).body).toEqual({
    ...unsigned, timestamp: '1700000000', sign: 'U1q8KAchlt+ocM9vRG/rtwroY6XMkyjtyUV9XOpczwI='
  })
  expect(webhookRequest(platform, urls[platform], undefined, 'hello', now).body).toEqual(unsigned)
})
it('uses WeCom markdown and Slack text', () => {
  expect(webhookRequest('wecom', urls.wecom, undefined, 'hello', now).body).toEqual({ msgtype: 'markdown', markdown: { content: 'hello' } })
  expect(webhookRequest('slack', urls.slack, undefined, 'hello', now).body).toEqual({ text: 'hello' })
})
it.each(WebhookPlatform.options)('escapes %s mentions and links and requires both HTTP and platform success', (platform) => {
  const { body } = webhookRequest(platform, urls[platform], undefined, '[hi](https://x.com) <!here> <@U123> @所有人 <at user_id="all">', now)
  expect(JSON.stringify(body)).not.toMatch(/@|<|https:|\]\(/)
  const field = platform === 'lark' || platform === 'feishu' ? 'code' : 'errcode'
  const ok = platform === 'slack' ? 'ok' : JSON.stringify({ [field]: 0 })
  const reason = (status: number, body: string) => webhookResult(platform, { status, body }, now).result.reason
  expect(reason(200, ok)).toBe('sent')
  expect(reason(302, ok)).not.toBe('sent')
  expect(reason(200, '{"errcode":"0","code":"0"}')).not.toBe('sent')
  expect(reason(429, '')).toBe('limited')
  const code = platform === 'dingtalk' ? 130101 : platform === 'wecom' ? 45009 : 11232
  if (platform !== 'slack') expect(reason(200, JSON.stringify({ [field]: code }))).toBe('limited')
  // What each platform answered a made-up address with, live on 2026-12-19.
  const gone = { dingtalk: 300005, feishu: 19001, lark: 19001, wecom: 93000 }
  if (platform === 'slack') expect(reason(404, 'no_team')).toBe('address')
  else expect(reason(200, JSON.stringify({ [field]: gone[platform] }))).toBe('address')
})
