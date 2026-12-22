import { z } from 'zod'

export const MAX_WEBHOOKS = 5
export const WebhookPlatform = z.enum(['dingtalk', 'feishu', 'lark', 'wecom', 'slack'])
export type WebhookPlatform = z.infer<typeof WebhookPlatform>
export const WebhookKind = z.enum(['waiting', 'finishedAsking', 'finished', 'workFailed', 'crashed'])
export type WebhookKind = z.infer<typeof WebhookKind>
export const WebhookContent = z.enum(['minimal', 'title', 'excerpt'])
export type WebhookContent = z.infer<typeof WebhookContent>

export const WebhookResult = z.object({
  at: z.number(),
  status: z.number().int().optional(),
  code: z.number().int().optional(),
  reason: z.enum(['sent', 'network', 'limited', 'signature', 'keyword', 'address', 'rejected'])
})
export type WebhookResult = z.infer<typeof WebhookResult>

const fields = z.object({
  name: z.string().trim().min(1).max(80),
  platform: WebhookPlatform,
  enabled: z.boolean().default(true),
  kinds: z.array(WebhookKind).max(WebhookKind.options.length).default(WebhookKind.options.filter((kind) => kind !== 'finished')),
  content: WebhookContent.default('title')
})
export const WebhookId = z.object({ id: z.string().uuid() })
export const WebhookSave = fields.extend({
  id: WebhookId.shape.id.optional(),
  url: z.string().trim().min(1).max(2048).optional(),
  secret: z.string().trim().min(1).max(512).nullable().optional()
})
export type WebhookSave = z.infer<typeof WebhookSave>
export const Webhook = fields.extend({
  ...WebhookId.shape,
  paused: z.boolean(),
  hasUrl: z.boolean(),
  hasSecret: z.boolean(),
  last: WebhookResult.nullable()
})
export type Webhook = z.infer<typeof Webhook>
export const Webhooks = z.array(Webhook).max(MAX_WEBHOOKS)
