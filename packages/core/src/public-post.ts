import { promises as dns } from 'node:dns'
import { request } from 'node:https'
import { isIP } from 'node:net'
import { publicNetworkAddress } from './public-network-address'

const PUSH_TIMEOUT_MS = 10_000

export type PublicResponse = { status: number; body: string; retryAfter?: string }

// false means no request went out, null means delivery is uncertain.
export async function publicPost(url: URL, body: Buffer, options: {
  headers: Record<string, string>
  stopped?: () => boolean
  readBody?: boolean
}): Promise<PublicResponse | false | null> {
  if (url.protocol !== 'https:' || url.username || url.password || url.hash) return false
  const hostname = url.hostname.replace(/^\[|\]$/g, '')
  const start = Date.now()
  const family = isIP(hostname)
  const addresses = family ? [{ address: hostname, family }] : await new Promise<{ address: string; family: number }[]>((resolve) => {
    const timeout = setTimeout(() => resolve([]), PUSH_TIMEOUT_MS)
    timeout.unref()
    void dns.lookup(hostname, { all: true }).then(resolve, () => resolve([])).finally(() => clearTimeout(timeout))
  })
  const address = addresses.find((entry) => publicNetworkAddress(entry.address))
  const timeLeft = PUSH_TIMEOUT_MS - (Date.now() - start)
  if (options.stopped?.() || !address || timeLeft <= 0) return false
  return new Promise((resolve) => {
    const finish = (result: PublicResponse | null) => {
      clearTimeout(timer)
      resolve(result)
    }
    // Use the checked address while TLS authenticates the endpoint's hostname.
    const outgoing = request(url, {
      method: 'POST', agent: false, family: address.family,
      lookup: (_host, _options, done) => done(null, address.address, address.family),
      headers: { ...options.headers, 'Content-Length': body.length }
    }, (response) => {
      const status = response.statusCode ?? 0
      const retryAfter = response.headers['retry-after']
      if (!options.readBody || (status >= 300 && status < 400)) {
        finish({ status, retryAfter, body: '' })
        response.destroy()
        return
      }
      let text = ''
      response.setEncoding('utf8')
      response.on('data', (chunk: string) => {
        text += chunk
        if (text.length > 16_384) {
          finish({ status, retryAfter, body: '' })
          response.destroy()
        }
      })
      response.on('end', () => finish({ status, retryAfter, body: text }))
      response.on('error', () => finish(null))
    })
    const timer = setTimeout(() => {
      finish(null)
      outgoing.destroy()
    }, timeLeft)
    timer.unref()
    outgoing.on('error', () => finish(null))
    outgoing.end(body)
  })
}
