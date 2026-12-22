import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { GitBlobReader } from './git-blob-reader'

describe('GitBlobReader', () => {
  let dir: string
  let reader: GitBlobReader
  const store = (data: Buffer | string): { sha: string; size: number } => {
    const file = path.join(dir, 'blob')
    writeFileSync(file, data)
    const sha = execFileSync('git', ['-C', dir, 'hash-object', '-w', file], { encoding: 'utf8' }).trim()
    return { sha, size: Buffer.byteLength(data) }
  }

  beforeEach(() => {
    dir = mkdtempSync(path.join(os.tmpdir(), 'antumi-blobs-'))
    execFileSync('git', ['init', '-q', dir])
    reader = new GitBlobReader(dir)
  })
  afterEach(() => {
    reader.close()
    rmSync(dir, { recursive: true, force: true })
  })

  it('reads blobs one after another through one process, byte for byte', async () => {
    const text = store('hello\nworld\n')
    const empty = store('')
    const binary = Buffer.from([0x0a, 0x00, 0xff, 0x0a, 0x0a])
    const raw = store(binary)
    const large = Buffer.alloc(5 * 1024 * 1024 + 3, 0x0a)
    const big = store(large)
    const [a, b, c, d] = await Promise.all([reader.read(text.sha, text.size), reader.read(empty.sha, 0), reader.read(raw.sha, raw.size), reader.read(big.sha, big.size)])
    expect(a.toString()).toBe('hello\nworld\n')
    expect(b.length).toBe(0)
    expect(c.equals(binary)).toBe(true)
    expect(d.equals(large)).toBe(true)
  })

  it('refuses a missing object or a wrong size and goes on reading', async () => {
    const text = store('notes')
    await expect(reader.read('0'.repeat(40), 1)).rejects.toThrow('missing')
    await expect(reader.read(text.sha, 99)).rejects.toThrow('not 99')
    expect((await reader.read(text.sha, text.size)).toString()).toBe('notes')
  })

  it('refuses reads once closed, and anything that is not an object id', async () => {
    await expect(reader.read('HEAD', 1)).rejects.toThrow('not an object id')
    reader.close()
    await expect(reader.read('a'.repeat(40), 1)).rejects.toThrow('closed')
  })
})
