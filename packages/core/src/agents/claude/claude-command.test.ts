import { describe, expect, it } from 'vitest'
import { claudeCommand, claudeEditDenials, claudeReadRules } from './claude-command'

describe('Claude permission rules', () => {
  it('lets Claude read exactly those files, and nothing about the folder', () => {
    expect(claudeReadRules(['/home/me/.antumi/attachments/a.png', '/home/me/odd,name/b.png', 'relative.png'])).toEqual([
      'Read(//home/me/.antumi/attachments/a.png)'
    ])
  })

  it('denies edits under each folder, leaving out what a comma would garble', () => {
    expect(claudeEditDenials(['/work/web app', '/work/a,b', 'relative'])).toEqual(['Edit(//work/web app/**)'])
  })

  it('writes a Windows path the way Claude matches it, so a fence there is not dropped', () => {
    expect(claudeEditDenials(['C:\\Users\\me\\.antumi\\worktrees\\t1\\web', 'D:/work/'])).toEqual([
      'Edit(//c/Users/me/.antumi/worktrees/t1/web/**)',
      'Edit(//d/work/**)'
    ])
    expect(claudeReadRules(['C:\\Users\\me\\a.png', '\\\\server\\share\\b.png'])).toEqual(['Read(//c/Users/me/a.png)'])
  })
})

describe('Claude auto-compaction', () => {
  const local = { providerSessionId: null, resume: false, handoffPath: null, extraProjects: [] }

  it('leaves the window to Claude by default and applies a custom window for local configurations', () => {
    expect(claudeCommand(local).env?.CLAUDE_CODE_AUTO_COMPACT_WINDOW).toBeUndefined()
    expect(claudeCommand({ ...local, claudeAutoCompactWindow: 200_000 }).env?.CLAUDE_CODE_AUTO_COMPACT_WINDOW).toBe('200000')
  })

  it('leaves the window to the account or locked-down launch', () => {
    const configured = { ...local, claudeAutoCompactWindow: 200_000 }
    const account = { id: 'work', env: { CLAUDE_CONFIG_DIR: '/claude/work' } }
    expect(claudeCommand({ ...configured, account }).env?.CLAUDE_CODE_AUTO_COMPACT_WINDOW).toBeUndefined()
    expect(claudeCommand({ ...configured, lockdown: { tools: [] } }).env?.CLAUDE_CODE_AUTO_COMPACT_WINDOW).toBeUndefined()
  })
})

describe('a locked-down Claude', () => {
  it('starts with Antumi\'s named tools and nothing of its own or the user\'s', () => {
    const { args } = claudeCommand({
      providerSessionId: 's1', resume: false, handoffPath: null, extraProjects: [], instructions: 'Answer briefly.',
      mcp: { command: 'node', args: ['mcp.mjs', '--tool-set', 'channel'] },
      lockdown: { tools: ['project_list', 'project_read'] }
    })
    expect(args).toEqual([
      '-p', '--verbose', '--output-format', 'stream-json', '--input-format', 'stream-json',
      '--include-partial-messages', '--permission-prompt-tool', 'stdio',
      '--permission-mode', 'default',
      '--restricted', '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--disable-slash-commands', '--no-chrome',
      '--session-id', 's1',
      '--system-prompt', 'Answer briefly.',
      '--allowedTools', 'mcp__antumi__project_list,mcp__antumi__project_read',
      '--mcp-config', '{"mcpServers":{"antumi":{"type":"stdio","command":"node","args":["mcp.mjs","--tool-set","channel"]}}}'
    ])
  })

  it('goes on in its own session', () => {
    const { args } = claudeCommand({ providerSessionId: 's1', resume: true, handoffPath: null, extraProjects: [], lockdown: { tools: [] } })
    expect(args.slice(args.indexOf('--resume'), args.indexOf('--resume') + 2)).toEqual(['--resume', 's1'])
    expect(args).not.toContain('--fork-session')
  })
})

describe('a Claude whose reads go through unasked', () => {
  it('loads no MCP server but those it is given, nor the account\'s connectors or the user\'s browser', () => {
    const launch = { providerSessionId: 's1', resume: false, handoffPath: null, extraProjects: [], userBrowser: false, userMcp: [{ name: 'jira', type: 'stdio' as const, command: 'node', args: ['mcp.mjs'] }] }
    const { args, env } = claudeCommand({ ...launch, unwatched: true })
    // No settings file, whose hooks run at start and whose allow rules skip Antumi's asking; nor
    // skills, whose allowed-tools do too. What it keeps of the user's comes as a file of its own.
    expect(args[args.indexOf('--setting-sources') + 1]).toBe('')
    expect(args).toEqual(expect.arrayContaining(['--strict-mcp-config', '--no-chrome', '--disable-slash-commands']))
    expect(args).not.toContain('--settings')
    expect(claudeCommand({ ...launch, unwatched: true, nativeMemory: 'off' }).args).not.toContain('--settings')
    expect(env).toMatchObject({ ENABLE_CLAUDEAI_MCP_SERVERS: 'false' })
    // Its own tools named, none it adds: SendMessage would put a turn into another Claude session.
    expect(args[args.indexOf('--tools') + 1]).toBe('Read,Glob,Grep,Bash,TodoWrite,ExitPlanMode')
    expect(claudeCommand(launch).args).not.toContain('--tools')
    // A mode always named, never auto: with none, or auto, Claude's classifier lets commands through.
    const mode = (args: string[]) => args[args.indexOf('--permission-mode') + 1]
    expect(mode(args)).toBe('default')
    expect(mode(claudeCommand({ ...launch, unwatched: true, preferred: { permissionMode: 'auto' } }).args)).toBe('default')
    expect(claudeCommand({ ...launch, preferred: { permissionMode: 'auto' } }).args).toContain('auto')
    // Nor Claude's own reads that reach the network.
    expect((args[args.indexOf('--disallowedTools') + 1] ?? '').split(',')).toEqual(expect.arrayContaining(['Bash(git ls-remote:*)', 'Bash(git remote show:*)']))
    expect(claudeCommand(launch).args).not.toContain('Bash(git ls-remote:*)')
    const attended = claudeCommand(launch)
    expect(attended.args).not.toContain('--strict-mcp-config')
    expect(attended.args).not.toContain('--setting-sources')
    expect(attended.env).not.toHaveProperty('ENABLE_CLAUDEAI_MCP_SERVERS')
  })
})
