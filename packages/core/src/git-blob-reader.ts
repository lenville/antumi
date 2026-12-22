import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import { CORE_GIT_GUARD } from './core-git'

type Pending = { sha: string; size: number; resolve: (data: Buffer) => void; reject: (error: Error) => void; timer: NodeJS.Timeout }

// Reads many blobs of one repository through a single `git cat-file --batch`, in order, instead of
// starting a git per file: a skill of a thousand files is a thousand processes otherwise. Blobs
// come out as committed; cat-file applies no smudge or text filters. One read at a time; close()
// when done, and a reader that failed is closed and refuses further reads.
export class GitBlobReader {
  private child: ChildProcessWithoutNullStreams | null = null
  private chunks: Buffer[] = []
  private buffered = 0
  // The body length of the answer being read, once its header is in.
  private header: number | null = null
  private queue: Pending[] = []
  private failed: Error | null = null

  constructor(private readonly dir: string, private readonly timeoutMs = 30_000) {}

  read(sha: string, size: number): Promise<Buffer> {
    if (this.failed) return Promise.reject(this.failed)
    if (!/^[0-9a-f]{40,64}$/.test(sha)) return Promise.reject(new Error(`not an object id: ${sha}`))
    const child = this.start()
    return new Promise<Buffer>((resolve, reject) => {
      const timer = setTimeout(() => this.fail(new Error('git cat-file timed out')), this.timeoutMs)
      this.queue.push({ sha, size, resolve, reject, timer })
      child.stdin.write(`${sha}\n`)
    })
  }

  close(): void {
    this.fail(new Error('reader closed'))
  }

  private start(): ChildProcessWithoutNullStreams {
    if (this.child) return this.child
    const child = spawn('git', [...CORE_GIT_GUARD, '--no-optional-locks', '-C', this.dir, 'cat-file', '--batch'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true })
    child.stdout.on('data', (chunk: Buffer) => {
      this.chunks.push(chunk)
      this.buffered += chunk.length
      this.drain()
    })
    child.stderr.resume()
    child.stdin.on('error', (error) => this.fail(error))
    child.on('error', (error) => this.fail(error))
    child.on('close', () => this.fail(new Error('git cat-file exited')))
    this.child = child
    return child
  }

  // Each answer is "<sha> blob <size>\n<bytes>\n", or "<sha> missing\n". The header is read as
  // soon as it is in; the body is joined once, when all of it is, so a large blob is copied once.
  private drain(): void {
    while (this.queue.length && this.buffered) {
      const pending = this.queue[0]
      if (!pending) return
      if (this.header === null) {
        const head = this.join()
        const newline = head.indexOf(0x0a)
        if (newline < 0) return
        const [sha, type, size] = head.subarray(0, newline).toString('utf8').split(' ')
        if (sha !== pending.sha) return this.fail(new Error('git cat-file answered out of order'))
        this.take(head, newline + 1)
        if (type !== 'blob') {
          this.settle(new Error(`object ${pending.sha} is ${type ?? 'unreadable'}`))
          continue
        }
        const length = Number(size)
        if (!Number.isSafeInteger(length) || length < 0) return this.fail(new Error(`git cat-file gave no size for ${pending.sha}`))
        this.header = length
      }
      const length = this.header
      if (this.buffered < length + 1) return
      const data = this.join()
      const body = Buffer.from(data.subarray(0, length))
      this.take(data, length + 1)
      this.header = null
      this.settle(length === pending.size ? body : new Error(`object ${pending.sha} has ${length} bytes, not ${pending.size}`))
    }
  }

  private join(): Buffer {
    const data = this.chunks.length === 1 && this.chunks[0] ? this.chunks[0] : Buffer.concat(this.chunks)
    this.chunks = [data]
    return data
  }

  private take(data: Buffer, bytes: number): void {
    const rest = data.subarray(bytes)
    this.chunks = rest.length ? [rest] : []
    this.buffered = rest.length
  }

  private settle(result: Buffer | Error): void {
    const pending = this.queue.shift()
    if (!pending) return
    clearTimeout(pending.timer)
    if (result instanceof Error) pending.reject(result)
    else pending.resolve(result)
  }

  private fail(error: Error): void {
    if (this.failed) return
    this.failed = error
    for (const pending of this.queue.splice(0)) {
      clearTimeout(pending.timer)
      pending.reject(error)
    }
    this.child?.stdin.end()
    this.child?.kill()
    this.child = null
    this.chunks = []
    this.buffered = 0
    this.header = null
  }
}
