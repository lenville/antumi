import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { loginShell, loginShellPath, lookupsHere, markedPath, type ShellRun } from './login-shell-path'

const marked = (path: string) => `__ANTUMI_PATH__${path}__ANTUMI_PATH__`
const extras = '/opt/homebrew/bin:/usr/local/bin:/Users/me/.local/bin'

describe('markedPath', () => {
  it('reads the PATH between the marks past what rc files printed', () => {
    expect(markedPath(`Welcome back\n${marked('/a:/b')}`)).toBe('/a:/b')
  })

  it('takes nothing a shell cut off before the closing mark', () => {
    expect(markedPath('__ANTUMI_PATH__/a:/b')).toBeNull()
  })
})

describe('loginShellPath', () => {
  it('asks an interactive login shell, which reads ~/.zshrc on macOS', async () => {
    const asked: string[][] = []
    const run: ShellRun = async (shell, args) => {
      asked.push([shell, ...args.slice(0, -1)])
      return marked('/Users/me/.nvm/versions/node/v24.1.0/bin:/usr/bin')
    }
    const path = await loginShellPath('darwin', { SHELL: '/bin/zsh', PATH: '/usr/bin' }, run, '/Users/me')
    expect(asked).toEqual([['/bin/zsh', '-i', '-l', '-c']])
    expect(path).toBe(`/Users/me/.nvm/versions/node/v24.1.0/bin:/usr/bin:${extras}`)
  })

  it('falls back to a login shell alone when the interactive one gives nothing', async () => {
    const asked: string[][] = []
    const run: ShellRun = async (_shell, args) => {
      asked.push(args.slice(0, -1))
      return args.includes('-i') ? '' : marked('/opt/homebrew/bin:/usr/bin')
    }
    expect(await loginShellPath('darwin', { PATH: '/usr/bin' }, run, '/Users/me')).toBe('/opt/homebrew/bin:/usr/bin:/usr/local/bin:/Users/me/.local/bin')
    expect(asked).toEqual([['-i', '-l', '-c'], ['-l', '-c']])
  })

  it('keeps its own PATH when neither shell answers', async () => {
    expect(await loginShellPath('linux', { PATH: '/usr/bin:/bin' }, async () => '', '/Users/me')).toBe(`/usr/bin:/bin:${extras}`)
  })
})

describe('lookupsHere', () => {
  it('tells an empty, relative or $PWD-made entry the cleaned PATH no longer shows', () => {
    expect(lookupsHere('/usr/bin:/bin', 'darwin')).toBe(false)
    expect(lookupsHere(':/usr/bin', 'darwin')).toBe(true)
    expect(lookupsHere('/usr/bin:node_modules/.bin', 'darwin')).toBe(true)
    expect(lookupsHere('/tmp/antumi-shell-x/bin:/usr/bin', 'darwin', ['/tmp/antumi-shell-x'])).toBe(true)
    expect(lookupsHere('/tmp/antumi-shell-xy/bin', 'darwin', ['/tmp/antumi-shell-x'])).toBe(false)
    expect(lookupsHere('C:\\Windows;D:\\bin;', 'win32')).toBe(false)
    expect(lookupsHere('C:\\Windows;;D:\\bin', 'win32')).toBe(true)
    expect(lookupsHere('C:\\Windows;bin', 'win32')).toBe(true)
  })

  it('asks the shell in a folder of its own and reports what its PATH looked up there', async () => {
    let asked: string | undefined
    const run: ShellRun = async (_shell, _args, cwd) => { asked = cwd; return marked(`:${cwd}/bin:/usr/bin`) }
    const shell = await loginShell('darwin', { SHELL: '/bin/zsh' }, run, '/Users/me')
    expect(asked).toMatch(/antumi-shell-/)
    expect(shell.relative).toBe(true)
    // Gone once asked: not a place to run programs from.
    expect(shell.path.split(':')).not.toContain(`${asked}/bin`)
    expect(shell.path.split(':')[0]).toBe('/usr/bin')
    expect((await loginShell('darwin', { SHELL: '/bin/zsh' }, async () => marked('/usr/bin'), '/Users/me')).relative).toBe(false)
  })

  it('asks where git finds a repository, so an entry made from its top shows as one', async () => {
    const run: ShellRun = async (_shell, _args, cwd) => {
      const top = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd, encoding: 'utf8' }).stdout.trim()
      return marked(`${top}/node_modules/.bin:/usr/bin`)
    }
    expect((await loginShell('darwin', { SHELL: '/bin/zsh' }, run, '/Users/me')).relative).toBe(true)
  })

  it('takes a shell that gave no PATH in time as one that may look a program up anywhere', async () => {
    const shell = await loginShell('darwin', { SHELL: '/bin/zsh', PATH: '/usr/bin' }, async () => '', '/Users/me')
    expect(shell.relative).toBe('unknown')
  })
})
