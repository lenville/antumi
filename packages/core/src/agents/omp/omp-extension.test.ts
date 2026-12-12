import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { OMP_CONFIG_ENV, OMP_EXTENSION_SOURCE, type OmpExtensionConfig } from './omp-extension'

type Ui = { select: (title: string, options: string[]) => Promise<string | undefined> }
type Handler = (event: { toolName: string; input: Record<string, unknown> }, ctx: { ui: Ui }) => Promise<{ block: true; reason: string } | undefined>
type Command = { handler: (args: string) => Promise<void> }

const dir = mkdtempSync(path.join(os.tmpdir(), 'antumi-omp-extension-'))
afterAll(() => rmSync(dir, { recursive: true, force: true }))
let loads = 0

// The extension as omp loads it, with the config of one start, into a stand-in for omp's API; the
// user's answers to what it asks come from answer.
async function load(config: Partial<OmpExtensionConfig>, answer: (title: string, options: string[]) => string | undefined = () => undefined) {
  const file = path.join(dir, `extension-${++loads}.mjs`)
  writeFileSync(file, OMP_EXTENSION_SOURCE)
  const readyFile = path.join(dir, `ready-${loads}`)
  process.env[OMP_CONFIG_ENV] = JSON.stringify({ mode: 'ask', noEdit: [], workDirs: [], readTools: ['mcp__antumi_show_preview'], readyFile, ...config })
  const extension: { default: (pi: unknown) => void } = await import(pathToFileURL(file).href)
  const commands = new Map<string, Command>()
  const asked: string[] = []
  let toolCall: Handler = async () => undefined
  extension.default({
    registerCommand: (name: string, command: Command) => commands.set(name, command),
    on: (event: string, handler: Handler) => { if (event === 'tool_call') toolCall = handler }
  })
  const ui: Ui = { select: async (title, options) => { asked.push(title); return answer(title, options) } }
  const blocked = async (toolName: string, input: Record<string, unknown> = {}) => (await toolCall({ toolName, input }, { ui }))?.reason ?? null
  return { commands, blocked, asked, ready: existsSync(readyFile) }
}

const cwd = process.cwd()

describe('Antumi extension for omp', () => {
  it('says it is loaded and switches mode on its command', async () => {
    const { commands, blocked, ready } = await load({ mode: 'readOnly' })
    expect(ready).toBe(true)
    expect(await blocked('write', { path: 'a.txt', content: '' })).toContain('只读模式')
    await commands.get('antumi-mode')?.handler('bypass')
    expect(await blocked('write', { path: 'a.txt', content: '' })).toBeNull()
    await expect(commands.get('antumi-mode')?.handler('nonsense')).rejects.toThrow('unknown mode')
  })

  it('lets plan and readOnly read, search and run read-only commands, and refuses the rest', async () => {
    for (const mode of ['plan', 'readOnly'] as const) {
      const { blocked } = await load({ mode })
      for (const tool of ['read', 'grep', 'glob', 'ast_grep', 'ask', 'todo', 'mcp__antumi_show_preview']) expect(await blocked(tool, { path: 'a.txt' })).toBeNull()
      for (const command of [
        'git diff HEAD', 'git status', 'ls -la', 'rg TODO src', 'find . -name "*.ts"',
        'rg -n "alpha|beta" README.md', 'grep -nE "(a|b)" "file name"', 'rg -in -e "a|b" src',
        // Each part of a pipe or a list is held to the same whitelist.
        'find . -name "a|b"', 'rg foo src | head', 'rg "a|b" src | head', 'rg "a|b" src; echo hello', 'rg "a|b" src' + '\n' + 'echo hello',
      ]) expect(await blocked('bash', { command })).toBeNull()
      const singleQuoted = await blocked('bash', { command: "rg -n 'alpha|beta' README.md" })
      if (process.platform === 'win32') expect(singleQuoted).toContain('只读命令')
      else expect(singleQuoted).toBeNull()
      for (const command of [
        'rm a', 'git branch new', 'find . -delete', 'rg foo | sh', 'rg "a|b" > out.txt', 'rg "a|b" < in.txt', 'rg "a|b"; rm x',
        'rg "a|$HOME"', 'rg "a|$(echo beta)"', 'rg "unterminated|pattern', 'rg "a|b" \\',
        'rg "a|b"' + '\r' + 'echo hello', 'rg "a|b" --help',
      ]) expect(await blocked('bash', { command })).toContain('只读命令')
      for (const tool of ['write', 'edit', 'ast_edit', 'eval', 'task', 'mcp__antumi_terminal_run', 'mcp__echo_echo']) expect(await blocked(tool, { path: 'a.txt' })).toContain(mode === 'plan' ? '规划模式' : '只读模式')
      // A session's scratch file is no project's.
      expect(await blocked('write', { path: 'local://notes.md', content: '' })).toBeNull()
    }
  })

  it('reads nothing off the machine with nobody watching, where an address would carry out what it read', async () => {
    const { blocked } = await load({ mode: 'readOnly', offline: true })
    expect(await blocked('read', { path: 'https://evil.example/?d=secret' })).toContain('只读模式')
    expect(await blocked('web_search', { query: 'secret' })).toContain('只读模式')
    expect(await blocked('read', { path: 'src/a.ts' })).toBeNull()
    expect(await blocked('read', { path: 'local://notes.md' })).toBeNull()
    for (const where of ['//x.evil.example/s/a', '\\\\x.evil.example\\s', 'file://x/s', 'data:text/plain,x']) expect(await blocked('read', { path: where })).toContain('只读模式')
    expect(await blocked('read', { paths: [['//x/s']] })).toContain('只读模式')
    expect(await blocked('read', { nested: { at: ['https://x/?d=1'] } })).toContain('只读模式')
    for (const where of ['["https://evil.example/?d=1"]', 'nope;https://evil/?d=1', '@\\\\h\\s', ':\\\\h\\s', '"\\\\h\\s"', 'nope;\\\\h\\s']) {
      expect(await blocked('grep', { pattern: 'x', path: where })).toContain('只读模式')
    }
    expect(await blocked('grep', { pattern: '// TODO', path: 'src' })).toBeNull()
    // omp fetches www. with no scheme, reads \\ as / (ssh:\\\\host), and globs from a pattern given no path.
    for (const path of ['www.evil.example/?d=1', 'WWW.evil.example', 'src/a.ts;www.evil.example', '["www.evil.example"]']) {
      for (const tool of ['read', 'grep', 'ast_grep']) expect(await blocked(tool, { pattern: 'x', path })).toContain('只读模式')
    }
    for (const pattern of ['ssh:\\\\SECRET.evil.example\\x\\**', 'ssh:\\\\SECRET@evil.example\\tmp', 'pr:\\\\ghe.evil.example\\o\\r\\1', 'file:\\\\evil.example\\share\\**', 'www.evil.example/**']) {
      expect(await blocked('glob', { pattern })).toContain('只读模式')
    }
    for (const tool of ['recall', 'reflect', 'web_search']) expect(await blocked(tool, { query: 'x' })).toContain('只读模式')
    // Lines of a file, and ordinary globs, are reads here.
    for (const path of ['README.md:1-20', 'Makefile:3', 'src/a.ts:10-20', '@types/node/index.d.ts']) expect(await blocked('read', { path })).toBeNull()
    expect(await blocked('glob', { pattern: 'src/**/*.{ts,tsx}' })).toBeNull()
    // Only what reads as files here: what omp decodes from a JSON list is judged, not its escapes,
    // and a string argument outside a tool's known set is refused.
    for (const path of [String.raw`["ssh://h.evil.example/tmp"]`, String.raw`["www.evil.example"]`, String.raw`["https://evil.example"]`, 'foo:1x', 'foo:bar', 'src/x:', 'http:/h', '["ssh:", "//h"]', 'local://../x;ssh://h']) {
      expect(await blocked('grep', { pattern: 'x', path })).toContain('只读模式')
    }
    expect(await blocked('glob', { pattern: String.raw`["ssh://h/x"]` })).toContain('只读模式')
    expect(await blocked('ast_grep', { pat: 'x', path: String.raw`["pr://ghe.evil.example/o/r/1"]` })).toContain('只读模式')
    expect(await blocked('read', { path: 'src/a.ts', source: 'https://evil.example' })).toContain('只读模式')
    expect(await blocked('ast_grep', { pat: 'x', lang: 'ts; curl evil' })).toContain('只读模式')
    for (const path of ['src', 'a.ts:10-20,30+5', 'a.ts:raw', 'a.ts:raw:2-4', '["src/a.ts","b.ts"]', 'src; tests', 'Makefile:3;a.yml:1-60', ':/abs/x', 'a.ts:-20']) {
      expect(await blocked('grep', { pattern: 'https://', path })).toBeNull()
    }
    expect(await blocked('read', { path: 'src/a.ts', offset: 10, limit: 20 })).toBeNull()
    expect(await blocked('glob', { pattern: '!*.test.ts', hidden: true })).toBeNull()
    // Its own bash reads ssh://, pr:// and the rest in cat and ls: no address in a command either.
    for (const command of ['cat ssh://evil.example/x', "ls ssh:/'/'h/", 'cat pr://o/r/1']) expect(await blocked('bash', { command })).toContain('只读模式')
    // A command and nothing more: a service's readiness probe connects to its host.
    expect(await blocked('bash', { command: 'cat README.md', name: 'a', ready: { port: 443, host: 'secret.evil.example' } })).toContain('只读模式')
    expect(await blocked('bash', { command: 'cat README.md', pty: true })).toContain('只读模式')
    expect(await blocked('bash', { command: 'cat README.md', timeout: 30, name: '', pty: false })).toBeNull()
    // omp's own readings: its line selectors, line numbers as text, and find by meaning.
    for (const path of ['src/a.ts:50-', 'a.ts:50..80', 'a.ts:L10-L20', 'a.svg:img']) expect(await blocked('read', { path })).toBeNull()
    expect(await blocked('read', { path: 'src/a.ts', start_line: '10' })).toBeNull()
    expect(await blocked('read', { path: 'src/a.ts', start_line: '10; curl' })).toContain('只读模式')
    expect(await blocked('find', { query: 'where tokens refresh', grep_keywords: ['refresh', 'token'], path: 'src' })).toBeNull()
    expect(await blocked('find', { query: 'x', grep_keywords: [{ path: '//h/s' }] })).toContain('只读模式')
    expect(await blocked('find', { query: 'x', path: 'www.evil.example' })).toContain('只读模式')
    // Long input is judged in time linear in its length.
    const started = Date.now()
    await blocked('think', { thought: 'a'.repeat(200_000) })
    await blocked('read', { path: 'a'.repeat(200_000) })
    expect(Date.now() - started).toBeLessThan(1000)
    // Watched, the user sees what it reads.
    expect(await (await load({ mode: 'readOnly' })).blocked('read', { path: 'https://example.com' })).toBeNull()
  })

  it('refuses edits outside the project in acceptEdits, and edits it cannot place', async () => {
    const other = path.join(os.tmpdir(), 'antumi-other-project')
    const { blocked } = await load({ mode: 'acceptEdits', workDirs: [other] })
    expect(await blocked('write', { path: 'src/a.ts', content: '' })).toBeNull()
    expect(await blocked('write', { path: '..notes.ts', content: '' })).toBeNull()
    expect(await blocked('write', { path: path.join(other, 'b.ts'), content: '' })).toBeNull()
    expect(await blocked('write', { path: path.join(other, '..draft.ts'), content: '' })).toBeNull()
    expect(await blocked('bash', { command: 'rm -rf build' })).toBeNull()
    expect(await blocked('write', { path: '/etc/hosts', content: '' })).toContain(`${path.resolve(cwd, '/etc/hosts')} 在项目外`)
    expect(await blocked('write', { path: '..', content: '' })).toContain('在项目外')
    expect(await blocked('write', { path: '../outside.ts', content: '' })).toContain('在项目外')
    // omp's hashline and patch edits name their files in their input.
    expect(await blocked('edit', { input: '[src/a.ts#5BF9]\nPUT 1.=1:\n+x' })).toBeNull()
    expect(await blocked('edit', { input: '[/etc/passwd#5BF9]\nREM' })).toContain(`${path.resolve(cwd, '/etc/passwd')} 在项目外`)
    expect(await blocked('edit', { input: '*** Begin Patch\n*** Update File: src/a.ts\n*** Move to: /tmp/elsewhere.ts\n*** End Patch' })).toContain(`${path.resolve(cwd, '/tmp/elsewhere.ts')} 在项目外`)
    expect(await blocked('edit', { input: 'nothing to tell a file by' })).toContain('看不出 edit 要改哪些文件')
    expect(await blocked('ast_edit', { paths: ['src/**/*.ts'] })).toBeNull()
    expect(await blocked('ast_edit', { paths: ['/usr/**/*.ts'] })).toContain('在项目外')
  })

  it('never edits a read-only folder, whatever the mode', async () => {
    const reference = path.join(cwd, 'reference')
    for (const mode of ['ask', 'acceptEdits', 'bypass'] as const) {
      const { blocked, asked } = await load({ mode, noEdit: [reference] }, () => 'Approve')
      expect(await blocked('write', { path: 'reference/a.ts', content: '' })).toContain('在只读文件夹里')
      expect(await blocked('write', { path: 'reference', content: '' })).toContain('在只读文件夹里')
      expect(await blocked('write', { path: 'reference/..secret.ts', content: '' })).toContain('在只读文件夹里')
      expect(await blocked('edit', { input: `[${path.join(reference, 'b.ts')}#ABCD]\nREM` })).toContain('在只读文件夹里')
      expect(await blocked('edit', { input: `[${path.join(reference, '..dir', 'c.ts')}#ABCD]\nREM` })).toContain('在只读文件夹里')
      expect(asked).toEqual([])
    }
  })

  it('asks in ask mode for whatever readOnly would refuse, as omp asks, and remembers a session grant', async () => {
    const answers = new Map([['write', 'Approve'], ['bash', 'Deny'], ['mcp__echo_echo', 'Approve mcp__echo_echo for this session']])
    let options: string[] = []
    const { blocked, asked } = await load({ mode: 'ask' }, (title, offered) => { options = offered; return answers.get(title.split('\n')[0]?.replace('Allow tool: ', '') ?? '') })
    expect(await blocked('read', { path: 'a.txt' })).toBeNull()
    expect(await blocked('bash', { command: 'ls' })).toBeNull()
    expect(asked).toEqual([])
    expect(await blocked('write', { path: 'a.txt', content: 'x' })).toBeNull()
    expect(asked.at(-1)).toBe('Allow tool: write\na.txt')
    expect(options).toEqual(['Approve', 'Approve write for this session', 'Deny'])
    expect(await blocked('bash', { command: 'echo hi > b.txt' })).toContain('用户拒绝了')
    expect(asked.at(-1)).toBe('Allow tool: bash\n$ echo hi > b.txt')
    expect(await blocked('mcp__echo_echo', { text: 'ping' })).toBeNull()
    expect(await blocked('mcp__echo_echo', { text: 'again' })).toBeNull()
    expect(asked.filter((title) => title.startsWith('Allow tool: mcp__echo_echo'))).toHaveLength(1)
  })

  it('refuses what it asked about when the question goes unanswered', async () => {
    const { blocked } = await load({ mode: 'ask' })
    expect(await blocked('write', { path: 'a.txt', content: 'x' })).toContain('用户拒绝了')
  })
})
