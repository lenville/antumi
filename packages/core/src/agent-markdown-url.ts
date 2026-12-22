import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { publicNetworkAddress } from './public-network-address'
import { Rejection } from './rejection'

// Same cap as the desktop's import of a picked file.
const MAX_BYTES = 128 * 1024
const TIMEOUT_MS = 15_000
const MAX_REDIRECTS = 5
export type Resolve = (host: string) => Promise<string[]>
const resolveHost: Resolve = async (host) => (await lookup(host, { all: true })).map((entry) => entry.address)

// A page link to a file becomes the link to its raw text; any other https link is read as it is.
export function rawMarkdownUrl(input: string): URL {
  const url = parse(input)
  const parts = url.pathname.split('/').filter(Boolean)
  if (url.hostname === 'github.com') {
    const [owner, repo, kind, ref, ...path] = parts
    if (!owner || !repo || kind !== 'blob' || !ref || path.length === 0) throw new Rejection('markdown-url-not-file')
    return new URL(`https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${path.join('/')}`)
  }
  if (url.hostname === 'gitee.com' && parts[2] === 'blob') {
    return new URL(`https://gitee.com/${[...parts.slice(0, 2), 'raw', ...parts.slice(3)].join('/')}`)
  }
  if (url.hostname === 'gitlab.com') {
    const dash = parts.indexOf('-')
    if (dash >= 0 && parts[dash + 1] === 'blob') {
      return new URL(`https://gitlab.com/${[...parts.slice(0, dash + 1), 'raw', ...parts.slice(dash + 2)].join('/')}`)
    }
  }
  return url
}

function parse(input: string): URL {
  let url: URL
  try {
    url = new URL(input.trim())
  } catch {
    throw new Rejection('markdown-url-invalid')
  }
  if (url.protocol !== 'https:') throw new Rejection('markdown-url-invalid')
  return url
}

// The link is the user's to choose, their company's own server included; where it sends on is the
// site's word, and may not lead to this machine or its network. 198.18.0.0/15 passes: a proxy in
// fake-IP mode answers every name with it.
async function checkRedirect(url: URL, resolve: Resolve): Promise<void> {
  const host = url.hostname.replace(/^\[|\]$/g, '')
  const addresses = isIP(host) ? [host] : await resolve(host).catch(() => [])
  // Only a proxy may know the name, and what it leads to there cannot be told: the user can still
  // choose that address themselves.
  if (addresses.length === 0) throw new Rejection('markdown-url-failed', `链接跳转到了 ${host}，这台电脑查不到它的地址，无法确认它不在内网，没有读取。如果信任它，请直接填写跳转后的链接：${url.href.slice(0, 1000)}`)
  const allowed = (address: string) => publicNetworkAddress(address) || (!isIP(host) && /^198\.1[89]\./.test(address))
  if (!addresses.every(allowed)) throw new Rejection('markdown-url-failed', '链接跳转到了本机或内网地址，没有读取')
}

export async function fetchAgentMarkdown(input: string, fetchImpl: typeof fetch = fetch, resolve: Resolve = resolveHost): Promise<{ text: string; name: string | null; url: string }> {
  const target = rawMarkdownUrl(input)
  const signal = AbortSignal.timeout(TIMEOUT_MS)
  let finalUrl = target
  let response: Response
  for (let hops = 0; ; hops++) {
    try {
      response = await fetchImpl(finalUrl, { redirect: 'manual', signal })
    } catch (error) {
      throw new Rejection('markdown-url-failed', error instanceof Error ? error.message : String(error))
    }
    const location = response.status >= 300 && response.status < 400 ? response.headers.get('location') : null
    if (location === null) break
    void response.body?.cancel().catch(() => {})
    if (hops >= MAX_REDIRECTS) throw new Rejection('markdown-url-failed', '链接跳转次数太多')
    if (!URL.canParse(location, finalUrl)) throw new Rejection('markdown-url-invalid')
    // A redirect must not leave https behind.
    const next = parse(new URL(location, finalUrl).href)
    if (next.host !== target.host) await checkRedirect(next, resolve)
    finalUrl = next
  }
  if (!response.ok) throw new Rejection('markdown-url-failed', `HTTP ${response.status}`)
  const bytes = await readCapped(response)
  if (bytes.includes(0)) throw new Rejection('markdown-url-not-text')
  const last = finalUrl.pathname.split('/').filter(Boolean).pop()
  return { text: new TextDecoder('utf-8').decode(bytes), name: last ? decodeName(last) : null, url: finalUrl.href }
}

function decodeName(name: string): string {
  try {
    return decodeURIComponent(name)
  } catch {
    return name
  }
}

async function readCapped(response: Response): Promise<Uint8Array> {
  const chunks: Uint8Array[] = []
  let total = 0
  if (!response.body) return new Uint8Array()
  const reader = response.body.getReader()
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > MAX_BYTES) throw new Rejection('markdown-url-too-large')
      chunks.push(value)
    }
  } catch (error) {
    if (error instanceof Rejection) throw error
    throw new Rejection('markdown-url-failed', error instanceof Error ? error.message : String(error))
  } finally {
    void reader.cancel().catch(() => {})
  }
  const out = new Uint8Array(total)
  let at = 0
  for (const chunk of chunks) { out.set(chunk, at); at += chunk.byteLength }
  return out
}
