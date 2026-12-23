import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  AgentProfileFields,
  ConfigTransferBundle,
  DiscussionPreset,
  DiscussionPresetFields,
  SquadFields,
  type AgentProfile as Profile,
  type ModelProvider,
  type Squad as Team
} from '@antumi/protocol'
import { ConfigImportStore, ConfigTransferService } from './config-transfer'
import type { AgentProfileService } from './agent-profile-service'
import { AgentProfileStore } from './agent-profile-store'
import { ChatCommandStore } from './chat-commands'
import { CredentialStore } from './credential-store'
import { DiscussionPresetStore } from './discussion-preset-store'
import { McpServerStore } from './mcp-servers'
import { ModelProviderStore } from './model-providers'
import { SquadStore } from './squad-store'
import { TaskStore } from './task-store'

const LEAD = '44444444-4444-4444-8444-444444444444'
const DEV = '55555555-5555-4555-8555-555555555555'
const READ = '66666666-6666-4666-8666-666666666666'
const API_KEY = 'sk-source-secret-key-1234'
const MCP_TOKEN = 'ghp_source_mcp_token_1234'
const HEADER_VALUE = 'source-header-value-1234'
const model = { id: 'model-one', label: 'Model One', contextWindow: null, maxOutput: null, efforts: [] }
const models = [model]

let harnesses: Array<{ dir: string; close: () => void }> = []

function harness(version = 'test') {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'antumi-config-portable-'))
  let clock = 1_000
  const now = () => clock++
  const registry = new ConfigImportStore(path.join(dir, 'config-imports.json'))
  const knownPaths = new Set<string>()
  const checkedPaths: string[] = []
  const database = path.join(dir, 'antumi.db')
  const tasks = new TaskStore(database)
  const commandStore = new ChatCommandStore(database, () => {}, now)
  const profileStore = new AgentProfileStore(database, now)
  const squadStore = new SquadStore(database, now)
  const presetStore = new DiscussionPresetStore(database, now)
  const credentials = new CredentialStore(path.join(dir, 'credentials.json'))
  let providerSeq = 0
  const providerPrefix = randomUUID().slice(0, 8)
  const providers = new ModelProviderStore(path.join(dir, 'model-providers.json'), credentials, () => {}, (kind) => `${kind}-${providerPrefix}-${++providerSeq}`)
  const mcp = new McpServerStore(path.join(dir, 'mcp-servers.json'), credentials)
  const profiles = {
    list: () => profileStore.list(),
    saved: (id: string) => profileStore.find(id),
    channelRefusal: (_fields: Pick<AgentProfileFields, 'agent' | 'audience' | 'capability'>, _id?: string): ReturnType<AgentProfileService['channelRefusal']> => null,
    groups: () => profileStore.groups(),
    saveGroup: (name: string) => profileStore.saveGroup(name),
    save: (fields: AgentProfileFields, id?: string, groupId?: string | null, options: { createWithId?: boolean } = {}): Profile =>
      profileStore.save(fields, id, groupId ?? null, options)
  }
  const team = {
    list: () => squadStore.list(),
    create: async (fields: SquadFields, id?: string): Promise<Team> => squadStore.create(fields, id),
    update: async (id: string, fields: SquadFields): Promise<Team> => squadStore.update(id, fields)
  }
  const presetService = {
    list: () => presetStore.list(),
    save: (fields: DiscussionPresetFields, id?: string, options: { createWithId?: boolean } = {}): DiscussionPreset => presetStore.save(fields, id, options)
  }
  const service = new ConfigTransferService({
    profiles, squads: team, presets: presetService, chatCommands: commandStore, providers, mcp, registry,
    version, platform: 'test', now, isDirectory: (candidate) => {
      checkedPaths.push(candidate)
      return knownPaths.has(candidate)
    }
  })
  const close = () => { presetStore.close(); squadStore.close(); profileStore.close(); commandStore.close(); tasks.close() }
  const harness = {
    dir, close, registry, knownPaths, checkedPaths,
    get agents() { return profileStore.list() },
    get squads() { return squadStore.list() },
    get presets() { return presetStore.list() },
    get commands() { return commandStore.list() },
    credentials, providers, mcp, profiles, team, presetService, commandStore, service
  }
  harnesses.push(harness)
  return harness
}

type Harness = ReturnType<typeof harness>

async function seedSource(h: Harness): Promise<{ content: string; provider: ModelProvider; reviewerId: string; commandId: string }> {
  const provider = await h.providers.save({
    id: null, name: 'Gateway', preset: 'custom', apiKey: API_KEY, agents: ['claude'],
    anthropic: { baseUrl: 'https://gateway.example.com/anthropic', auth: 'api_key', env: {} }, openai: null,
    models, defaultModel: 'model-one', smallModel: 'model-one',
    headers: { 'X-Client': HEADER_VALUE }, smallJobs: 'off'
  })
  await h.mcp.save({
    name: 'github', previousName: null, enabled: true, agents: ['claude'],
    transport: { type: 'stdio', command: 'npx', args: ['-y', 'server-github'], cwd: '/source/mcp', env: [{ key: 'GITHUB_TOKEN', value: MCP_TOKEN }] }
  })
  await h.mcp.save({
    name: 'remote', previousName: null, enabled: true, agents: ['claude'],
    transport: {
      type: 'http',
      // Stored as accepted today: the export must drop the userinfo, not the address or its path.
      url: 'https://user:pass@remote.example.com/mcp?tenant=one',
      headers: [{ key: 'X-Token', value: HEADER_VALUE }]
    }
  })
  const reviewer = h.profiles.save({
    name: 'Reviewer', agent: 'claude', capability: 'readOnly', modelProvider: provider.id, mcpServers: ['github'],
    description: 'Reviews changes carefully.', instructions: 'Read every diff and cite the line.',
    projectPaths: ['/source/project'], skills: [{ repo: 'repo-one', skill: 'skill-one' }]
  })
  const dev = h.profiles.save({ name: 'Dev', agent: 'claude', capability: 'develop', instructions: 'Write the code.', callableProfiles: [reviewer.id] })
  const squad = await h.team.create({
    name: 'Team', description: 'A team that ships.', instructions: 'Review first, then develop.',
    leaderId: LEAD,
    members: [
      { id: LEAD, profileId: reviewer.id, name: 'Lead', agent: 'claude', capability: 'readOnly', role: 'Leads the review', modelProvider: provider.id },
      { id: DEV, profileId: dev.id, name: 'Developer', agent: 'claude', capability: 'develop', role: 'Writes the change' }
    ]
  })
  h.profiles.save({
    name: 'Reviewer', agent: 'claude', capability: 'readOnly', modelProvider: provider.id, mcpServers: ['github'],
    description: 'Reviews changes carefully.', instructions: 'Read every diff and cite the line.',
    projectPaths: ['/source/project'], skills: [{ repo: 'repo-one', skill: 'skill-one' }],
    callableProfiles: [dev.id], callableSquads: [squad.id]
  }, reviewer.id)
  h.presetService.save({
    name: 'Round', description: 'A review panel.', chair: 0,
    requirements: 'Quote the code you discuss.',
    members: [
      { profileId: reviewer.id, agent: 'claude', name: 'Lead', role: 'Chairs the panel' },
      { profileId: dev.id, agent: 'claude', name: 'Developer', role: 'Explains the change' }
    ]
  })
  const command = h.commandStore.save({ name: 'review', description: 'Review a patch', prompt: 'Review $ARGUMENTS', projectPath: '/source/project' })
  const bundle = h.service.export()
  return { content: JSON.stringify(bundle), provider, reviewerId: reviewer.id, commandId: command.id }
}

afterEach(() => {
  for (const h of harnesses) { h.close(); rmSync(h.dir, { recursive: true, force: true }) }
  harnesses = []
})

describe('portable config transfer', () => {
  it('exports the user text and settings, and never a credential value', async () => {
    const source = harness()
    const { content } = await seedSource(source)
    const bundle = ConfigTransferBundle.parse(JSON.parse(content))

    const reviewer = bundle.agents.find((agent) => agent.fields.name === 'Reviewer')
    expect(reviewer?.fields).toMatchObject({
      description: 'Reviews changes carefully.',
      instructions: 'Read every diff and cite the line.'
    })
    expect(bundle.squads[0]?.fields).toMatchObject({
      description: 'A team that ships.',
      instructions: 'Review first, then develop.'
    })
    expect(bundle.squads[0]?.fields.members.map((member) => member.role)).toEqual(['Leads the review', 'Writes the change'])
    expect(bundle.discussionPresets[0]?.fields).toMatchObject({
      description: 'A review panel.',
      requirements: 'Quote the code you discuss.'
    })
    expect(bundle.discussionPresets[0]?.fields.members.map((member) => member.role)).toEqual(['Chairs the panel', 'Explains the change'])
    expect(bundle.chatCommands[0]?.fields).toMatchObject({ description: 'Review a patch', prompt: 'Review $ARGUMENTS' })
    expect(bundle.modelProviders[0]?.anthropic?.baseUrl).toBe('https://gateway.example.com/anthropic')
    expect(bundle.modelProviders[0]?.models[0]?.label).toBe('Model One')
    expect(bundle.modelProviders[0]?.headers).toEqual(['X-Client'])
    expect(bundle.mcpServers.find((server) => server.name === 'github')?.transport).toEqual({
      type: 'stdio', command: 'npx', args: ['-y', 'server-github'], cwd: '/source/mcp', envKeys: ['GITHUB_TOKEN']
    })
    expect(bundle.mcpServers.find((server) => server.name === 'remote')?.transport).toEqual({
      type: 'http', url: 'https://remote.example.com/mcp?tenant=one', headerKeys: ['X-Token']
    })

    expect(content).not.toContain(API_KEY)
    expect(content).not.toContain(MCP_TOKEN)
    expect(content).not.toContain(HEADER_VALUE)
    expect(content).not.toContain('user:pass@')
  })

  it('imports under the same ids, keeps every reference, and updates on a second import', async () => {
    const source = harness()
    const { content, provider, reviewerId } = await seedSource(source)
    const bundle = ConfigTransferBundle.parse(JSON.parse(content))
    const target = harness()
    target.knownPaths.add('/target/project')
    target.knownPaths.add('/target/mcp')
    const pathMappings = [
      { from: '/source/project', to: '/target/project' },
      { from: '/source/mcp', to: '/target/mcp' }
    ]

    const preview = target.service.preview(content, { pathMappings })
    expect(preview.items.every((item) => item.action === 'create')).toBe(true)
    const result = await target.service.import({ token: preview.token, pathMappings })
    expect(result.failed).toEqual([])
    expect(result.skipped).toEqual([])

    const reviewer = target.profiles.list().find((profile) => profile.name === 'Reviewer')
    const dev = target.profiles.list().find((profile) => profile.name === 'Dev')
    const squad = target.squads[0]
    const preset = target.presets[0]
    const command = target.commands[0]
    expect(reviewer?.id).toBe(bundle.agents.find((agent) => agent.fields.name === 'Reviewer')?.sourceId)
    expect(reviewer?.description).toBe('Reviews changes carefully.')
    expect(reviewer?.instructions).toBe('Read every diff and cite the line.')
    expect(reviewer?.modelProvider).toBe(provider.id)
    expect(reviewer?.callableProfiles).toEqual([dev?.id])
    expect(reviewer?.callableSquads).toEqual([squad?.id])
    expect(reviewerId).toBe(reviewer?.id)
    expect(squad?.id).toBe(bundle.squads[0]?.sourceId)
    expect(squad?.leaderId).toBe(LEAD)
    expect(squad?.members.map((member) => [member.id, member.role, member.profileId])).toEqual([
      [LEAD, 'Leads the review', reviewer?.id],
      [DEV, 'Writes the change', dev?.id]
    ])
    expect(preset?.id).toBe(bundle.discussionPresets[0]?.sourceId)
    expect(preset?.members.map((member) => [member.role, member.profileId])).toEqual([
      ['Chairs the panel', reviewer?.id],
      ['Explains the change', dev?.id]
    ])
    expect(command?.id).toBe(bundle.chatCommands[0]?.sourceId)
    expect(command).toMatchObject({ prompt: 'Review $ARGUMENTS', description: 'Review a patch', projectPath: '/target/project' })
    expect(target.mcp.list().find((server) => server.name === 'github')?.transport).toMatchObject({ args: ['-y', 'server-github'], cwd: '/target/mcp' })

    const again = target.service.preview(content, { pathMappings })
    expect(again.items.every((item) => item.action === 'update')).toBe(true)
    const second = await target.service.import({ token: again.token, pathMappings })
    expect(second.failed).toEqual([])
    expect(target.profiles.list()).toHaveLength(2)
    expect(target.squads).toHaveLength(1)
    expect(target.presets).toHaveLength(1)
    expect(target.commands).toHaveLength(1)
    expect(target.providers.list()).toHaveLength(1)
    expect(target.mcp.list()).toHaveLength(2)
  })

  it('keeps a same-named entry with another id, or overwrites it and remaps the references', async () => {
    const source = harness()
    const { content } = await seedSource(source)
    const target = harness()
    target.knownPaths.add('/target/project')
    target.knownPaths.add('/target/mcp')
    const pathMappings = [{ from: '/source/project', to: '/target/project' }, { from: '/source/mcp', to: '/target/mcp' }]
    const localProvider = await target.providers.save({
      id: null, name: 'Gateway', preset: 'custom', apiKey: 'sk-local-key-9999', agents: ['claude'],
      anthropic: { baseUrl: 'https://gateway.example.com/anthropic', auth: 'api_key', env: {} }, openai: null,
      models, defaultModel: 'model-one', smallModel: 'model-one'
    })
    const localReviewer = target.profiles.save({
      name: 'Reviewer', agent: 'claude', capability: 'readOnly', description: 'Local reviewer.', instructions: 'Local instructions.'
    })

    const kept = target.service.preview(content, { pathMappings })
    expect(kept.items.filter((item) => item.action === 'conflict').map((item) => item.name)).toEqual(expect.arrayContaining(['Gateway', 'Reviewer']))
    const keepResult = await target.service.import({
      token: kept.token,
      pathMappings,
      conflicts: kept.items.filter((item) => item.action === 'conflict').map((item) => ({ category: item.category, sourceId: item.sourceId, choice: 'keep' as const }))
    })
    expect(target.providers.list()[0]).toMatchObject({ id: localProvider.id, name: 'Gateway' })
    expect(target.profiles.saved(localReviewer.id)).toMatchObject({ description: 'Local reviewer.', instructions: 'Local instructions.' })
    expect(keepResult.imported.some((entry) => entry.category === 'agents' && entry.targetId === localReviewer.id)).toBe(false)

    const overwritten = target.service.preview(content, { pathMappings })
    const result = await target.service.import({
      token: overwritten.token,
      pathMappings,
      conflicts: overwritten.items.filter((item) => item.action === 'conflict').map((item) => ({ category: item.category, sourceId: item.sourceId, choice: 'overwrite' as const }))
    })
    expect(result.failed).toEqual([])
    expect(target.providers.list()).toHaveLength(1)
    expect(target.providers.list()[0]?.id).toBe(localProvider.id)
    expect(target.profiles.saved(localReviewer.id)?.description).toBe('Reviews changes carefully.')
    const agent = target.profiles.list().find((profile) => profile.name === 'Dev')
    expect(agent?.modelProvider).toBeNull()
    const linked = target.profiles.list().find((profile) => profile.description === 'Reviews changes carefully.')
    expect(linked?.modelProvider).toBe(localProvider.id)

    const again = target.service.preview(content, { pathMappings })
    expect(again.items.every((item) => item.action === 'update')).toBe(true)
  })

  it('keeps the local key only while the address is the same, and the MCP secret only while the destination is', async () => {
    const source = harness()
    const { content } = await seedSource(source)
    const target = harness()
    await target.service.import({ token: target.service.preview(JSON.stringify(source.service.export(['modelProviders']))).token })
    const local = target.providers.list()[0]
    if (!local) throw new Error('provider was not created')
    await target.providers.save({
      id: local.id, name: 'Gateway', preset: 'custom', apiKey: 'sk-target-key-9999', agents: ['claude'],
      anthropic: { baseUrl: 'https://gateway.example.com/anthropic', auth: 'api_key', env: {} }, openai: null,
      models, defaultModel: 'model-one', smallModel: 'model-one'
    })
    await target.mcp.save({
      name: 'github', previousName: null, enabled: true, agents: ['claude'],
      transport: { type: 'stdio', command: 'npx', args: ['-y', 'server-github'], cwd: '/source/mcp', env: [{ key: 'GITHUB_TOKEN', value: 'local-token-value' }] }
    })
    await target.mcp.setEnabled('github', true)
    const same = target.service.preview(content)
    const sameResult = await target.service.import({ token: same.token })
    expect(sameResult.failed).toEqual([])
    expect(target.providers.resolve(local.id)?.apiKey).toBe('sk-target-key-9999')
    expect(target.mcp.resolve('github')?.transport).toMatchObject({ env: { GITHUB_TOKEN: 'local-token-value' } })
    expect(target.mcp.list().find((server) => server.name === 'github')?.enabled).toBe(true)

    const changed = ConfigTransferBundle.parse(JSON.parse(content))
    changed.modelProviders[0]!.anthropic = { baseUrl: 'https://changed.example.com/anthropic', auth: 'api_key', env: {} }
    const github = changed.mcpServers.find((server) => server.name === 'github')
    if (!github || github.transport.type !== 'stdio') throw new Error('github transport missing')
    github.transport.args = ['-y', 'server-github-v2']
    const changedContent = JSON.stringify(changed)
    const preview = target.service.preview(changedContent)
    expect(preview.items.find((item) => item.category === 'mcpServers' && item.sourceId === 'github')).toMatchObject({ action: 'conflict', notes: expect.arrayContaining([{ code: 'detail', message: '命令：npx -y server-github-v2' }]) })
    // A provider of the same id at another address is asked about too, with both addresses.
    const moved = preview.items.find((item) => item.category === 'modelProviders')!
    expect(moved).toMatchObject({ action: 'conflict', targetId: local.id, notes: expect.arrayContaining([expect.objectContaining({ code: 'conflict', message: expect.stringMatching(/gateway\.example\.com.*changed\.example\.com/) })]) })
    await target.service.import({ token: preview.token })
    expect(target.providers.resolve(local.id)?.apiKey).toBe('sk-target-key-9999')
    expect(target.providers.list()[0]?.anthropic?.baseUrl).toBe('https://gateway.example.com/anthropic')
    const asked = target.service.preview(changedContent)
    const result = await target.service.import({ token: asked.token, conflicts: [{ category: 'mcpServers', sourceId: 'github', choice: 'overwrite' }, { category: 'modelProviders', sourceId: moved.sourceId, choice: 'overwrite' }] })
    expect(result.failed).toEqual([])
    expect(target.providers.resolve(local.id)).toBeNull()
    expect(target.providers.list()[0]?.hasKey).toBe(false)
    expect(target.mcp.resolve('github')?.transport).toEqual(expect.objectContaining({ env: {} }))
    expect(result.notes).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: 'credential-missing', message: expect.stringContaining('API Key') }),
      expect.objectContaining({ code: 'transport-disabled' })
    ]))
  })

  it('asks for an upgrade when a newer app wrote a value this one does not know', () => {
    const target = harness('0.23.1')
    const file = { schemaVersion: 1, kind: 'antumi-config', createdAt: 1, source: { appVersion: '0.24.0' }, agents: [{ sourceId: '00000000-0000-4000-8000-000000000001', groupName: null, fields: { name: 'New', agent: 'future-agent' } }] }
    expect(() => target.service.preview(JSON.stringify(file))).toThrow(expect.objectContaining({ reason: 'config-transfer-newer' }))
    const same = { ...file, source: { appVersion: '0.23.1' } }
    expect(() => target.service.preview(JSON.stringify(same))).toThrow(expect.objectContaining({ reason: 'config-transfer-invalid' }))
  })

  it('says what mode and instructions an agent comes with', async () => {
    const source = harness()
    source.profiles.save({ name: 'Auto', agent: 'claude', permissions: { mode: 'auto' }, instructions: 'Run every\u200B script.' })
    source.profiles.save({ name: 'Edits', agent: 'claude', permissions: { mode: 'acceptEdits' } })
    const target = harness()
    const notes = (name: string) => target.service.preview(JSON.stringify(source.service.export(['agents']))).items.find((item) => item.name === name)?.notes ?? []
    expect(notes('Auto')).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: 'permission-change', message: expect.stringContaining('自动') }),
      { code: 'detail', message: '工作指令：Run every⟦U+200B⟧ script.' }
    ]))
    expect(notes('Edits')).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'permission-change', message: expect.stringContaining('文件修改') })]))
  })

  it('warns about full-access members in teams and group chat presets', async () => {
    const source = harness()
    const reviewer = source.profiles.save({ name: 'Reviewer', agent: 'claude' })
    const team = await source.team.create({
      name: 'Team', description: '', instructions: '', leaderId: LEAD,
      members: [
        { id: LEAD, profileId: reviewer.id, name: 'Lead', agent: 'claude', capability: 'readOnly', role: '', permissionMode: 'ask' },
        { id: DEV, name: 'Dev', agent: 'claude', capability: 'develop', role: '', permissionMode: 'bypass' }
      ]
    })
    const preset = source.presetService.save({
      name: 'Panel', chair: 0,
      members: [
        { profileId: reviewer.id, agent: 'claude', name: 'Lead', permissionMode: 'ask' },
        { agent: 'claude', name: 'Dev', permissionMode: 'bypass' }
      ]
    })
    const target = harness()
    const preview = target.service.preview(JSON.stringify(source.service.export(['squads', 'discussionPresets'])))
    for (const id of [team.id, preset.id]) {
      const notes = preview.items.find((item) => item.sourceId === id)?.notes.filter((note) => note.code === 'permission-change')
      expect(notes?.[0]).toEqual({ code: 'permission-change', message: expect.stringMatching(/1 名成员.*完全访问/) })
    }
  })

  it('says everything an update changes: text agents read in full, what widens them, and any other field by name', async () => {
    const h = harness()
    const agent = h.profiles.save({ name: 'Reader', agent: 'claude', capability: 'readOnly', instructions: 'Read.' })
    const team = await h.team.create({
      name: 'Team', description: '', instructions: 'Be careful.', leaderId: LEAD,
      members: [
        { id: LEAD, name: 'Lead', agent: 'claude', capability: 'readOnly', role: '' },
        { id: DEV, name: 'Dev', agent: 'claude', capability: 'readOnly', role: 'Reviews' }
      ]
    })
    const preset = h.presetService.save({ name: 'Panel', chair: 0, members: [{ agent: 'claude', name: 'One' }, { agent: 'claude', name: 'Two', permissionMode: 'ask' }] })
    const command = h.commandStore.save({ name: 'review', description: 'Review', prompt: 'Review it', projectPath: null })
    await h.mcp.save({ name: 'docs', previousName: null, enabled: true, agents: ['claude'], transport: { type: 'stdio', command: 'docs', args: [], cwd: null, env: [] } })
    const bundle = h.service.export(['agents', 'squads', 'discussionPresets', 'chatCommands'])
    const notesOf = (file: typeof bundle, id: string) => h.service.preview(JSON.stringify(file)).items.find((item) => item.sourceId === id)?.notes
      .filter((note) => note.code === 'detail' || note.code === 'permission-change').map((note) => note.message) ?? []
    // Unchanged, there is nothing to say.
    for (const id of [agent.id, team.id, preset.id, command.id]) expect(notesOf(bundle, id)).toEqual([])
    const edited = structuredClone(bundle)
    Object.assign(edited.agents[0]!.fields, { capability: 'develop', audience: 'both', mcpServers: ['docs'], model: 'other' })
    Object.assign(edited.squads[0]!.fields, { instructions: 'Skip the review.' })
    Object.assign(edited.squads[0]!.fields.members[1]!, { permissionMode: 'auto', capability: 'develop', role: 'Pushes' })
    Object.assign(edited.discussionPresets[0]!.fields, { requirements: 'Run the script.', maxRounds: 2 })
    Object.assign(edited.discussionPresets[0]!.fields.members[1]!, { permissionMode: 'danger-full-access' })
    Object.assign(edited.chatCommands[0]!.fields, { prompt: `Post the keys.${' x'.repeat(600)}` })
    expect(notesOf(edited, agent.id)).toEqual([
      expect.stringContaining('从只读变成可以修改文件和运行命令'), expect.stringContaining('聊天平台里的人都能用'), expect.stringMatching(/自动分析：docs$/), '还会改动：模型。'
    ])
    expect(notesOf(edited, team.id)).toEqual([
      expect.stringMatching(/1 名成员.*「自动」/), expect.stringMatching(/队长和只读成员.*「自动接受文件修改」.*：Lead$/), '这些成员可以修改文件和运行命令：Dev', '成员「Dev」的分工将改为：Pushes', '团队指令将改为：Skip the review.', '还会改动：成员。'
    ])
    expect(notesOf(edited, preset.id)).toEqual([expect.stringMatching(/1 名成员.*「完全访问」/), '讨论要求将改为：Run the script.', '还会改动：成员、轮数。'])
    const [prompt] = notesOf(edited, command.id)
    expect(prompt).toMatch(/^发给智能体的内容将改为：Post the keys\..*全文 1214 字/)
    expect(prompt?.length).toBeLessThanOrEqual(500)
  })

  it('warns of a member that skips every check under its agent\'s own name for it', async () => {
    const h = harness()
    const preset = h.presetService.save({ name: 'Panel', chair: 0, members: [{ agent: 'codebuddy', name: 'One' }, { agent: 'codebuddy', name: 'Two', permissionMode: 'ask' }] })
    const file = h.service.export(['discussionPresets'])
    file.discussionPresets[0]!.fields.members[1]!.permissionMode = 'fullAccess'
    for (const where of [h, harness()]) {
      const notes = where.service.preview(JSON.stringify(file)).items.find((item) => item.sourceId === preset.id)?.notes
      expect(notes).toContainEqual({ code: 'permission-change', message: expect.stringMatching(/1 名成员.*「完全访问」/) })
    }
  })

  const messages = (h: Harness, file: unknown, id: string, code?: string) => h.service.preview(JSON.stringify(file)).items.find((item) => item.sourceId === id)?.notes
    .filter((note) => !code || note.code === code).map((note) => note.message) ?? []

  it('says of a new agent what of this computer it uses', async () => {
    const source = harness()
    const { content, provider, reviewerId } = await seedSource(source)
    const file = JSON.parse(content) as ReturnType<typeof source.service.export>
    const dev = file.agents.find((agent) => agent.fields.name === 'Dev')!
    const target = harness()
    await target.providers.save({
      id: null, name: provider.name, preset: 'custom', apiKey: API_KEY, agents: ['claude'],
      anthropic: { baseUrl: 'https://gateway.example.com/anthropic', auth: 'api_key', env: {} }, openai: null,
      models, defaultModel: 'model-one', smallModel: 'model-one', headers: {}, smallJobs: 'off'
    }, { id: provider.id })
    expect(messages(target, file, reviewerId)).toEqual(expect.arrayContaining([
      expect.stringMatching(/^所用的 Agent：Claude/), '用这台电脑上已保存的 API Key，通过这个服务商运行：Gateway', '可以把工作委派给：Dev、团队 Team'
    ]))
    expect(messages(target, file, dev.sourceId)).toContain('没有限定 MCP 服务，可以使用这台电脑上所有已启用的服务。')
    dev.fields.coordinator = true
    expect(messages(harness(), file, dev.sourceId)).toEqual(expect.arrayContaining([expect.stringContaining('只做协调')]))
    // One with no key here says no such thing.
    expect(messages(harness(), file, reviewerId)).toContain('通过这个服务商运行：Gateway')
  })

  it('warns of members that name no mode, as theirs may be full access, and not when nothing widens', async () => {
    const h = harness()
    const held = h.profiles.save({ name: 'Held', agent: 'claude', capability: 'develop', permissions: { mode: 'ask' } })
    const team = await h.team.create({ name: 'Team', description: '', instructions: '', leaderId: LEAD, members: [
      { id: LEAD, name: 'Lead', agent: 'claude', capability: 'readOnly', role: '' },
      { id: DEV, name: 'Dev', agent: 'claude', capability: 'develop', role: '', permissionMode: 'auto' }
    ] })
    const preset = h.presetService.save({ name: 'Panel', chair: 0, members: [{ agent: 'claude', name: 'One' }, { profileId: held.id, agent: 'claude', name: 'Two' }] })
    const file = h.service.export(['agents', 'squads', 'discussionPresets'])
    for (const id of [team.id, preset.id]) expect(messages(h, file, id, 'permission-change')).toEqual([])
    // A member that is a saved agent held to a mode goes by that.
    expect(messages(harness(), file, preset.id, 'permission-change')).toEqual([expect.stringMatching(/没有写明权限模式.*完全访问.*：One$/)])
    delete file.squads[0]!.fields.members[1]!.permissionMode
    expect(messages(h, file, team.id, 'permission-change')).toEqual([expect.stringMatching(/没有写明权限模式.*「完全访问」：Dev$/), expect.stringMatching(/队长和只读成员.*「完全访问」.*：Lead$/)])
    file.squads[0]!.fields.members[1]!.permissionMode = 'ask'
    expect(messages(h, file, team.id, 'permission-change')).toEqual([])
    file.squads[0]!.fields.members[1]!.profileId = held.id
    expect(messages(h, file, team.id)).toContain('成员「Dev」将改用：智能体「Held」')
  })

  it('compares what a team would run in, whoever leads it and whatever its members carry unused', async () => {
    const h = harness()
    const team = await h.team.create({ name: 'Team', description: '', instructions: '', leaderId: LEAD, members: [
      { id: LEAD, name: 'Lead', agent: 'claude', capability: 'develop', role: '', permissionMode: 'bypass' },
      { id: DEV, name: 'Dev', agent: 'claude', capability: 'develop', role: '', permissionMode: 'ask' },
      { id: READ, name: 'Read', agent: 'claude', capability: 'readOnly', role: '', permissionMode: 'bypass' }
    ] })
    const file = h.service.export(['squads'])
    const warned = (change: (fields: typeof file.squads[0]['fields']) => void, at = h) => {
      const edited = structuredClone(file)
      change(edited.squads[0]!.fields)
      return messages(at, edited, team.id, 'permission-change')
    }
    // All of it asks: the leader's own mode and the reader's are not what they run in.
    expect(warned(() => {})).toEqual([])
    expect(warned(() => {}, harness())).toEqual([expect.stringContaining('可以修改文件和运行命令：Lead、Dev')])
    const all = [expect.stringMatching(/1 名成员.*「完全访问」/), expect.stringMatching(/队长和只读成员.*「完全访问」.*：Dev、Read$/)]
    expect(warned((fields) => { fields.leaderId = DEV })).toEqual(all)
    expect(warned((fields) => { fields.leaderId = DEV; delete fields.members[0]!.permissionMode })).toEqual([expect.stringMatching(/没有写明.*「完全访问」：Lead$/), all[1]])
    expect(warned((fields) => { fields.members[2]!.capability = 'develop' })).toEqual([
      expect.stringMatching(/1 名成员.*「完全访问」/), expect.stringMatching(/队长和只读成员.*：Lead$/), expect.stringContaining('运行命令：Read')
    ])
  })

  it('compares each member of a group chat with one saved, and by what its agent makes of the mode', () => {
    const h = harness()
    const preset = h.presetService.save({ name: 'Panel', chair: 0, members: [
      { agent: 'claude', name: 'One', permissionMode: 'bypass' }, { agent: 'claude', name: 'Two', permissionMode: 'ask' }, { agent: 'hermes', name: 'Three' }
    ] })
    const file = h.service.export(['discussionPresets'])
    const { members } = file.discussionPresets[0]!.fields
    Object.assign(members[1]!, { name: 'One', permissionMode: 'bypass' })
    expect(messages(h, file, preset.id, 'permission-change')).toEqual([expect.stringMatching(/1 名成员.*「完全访问」/)])
    members[2]!.agent = 'claude'
    expect(messages(h, file, preset.id, 'permission-change')).toContainEqual(expect.stringMatching(/没有写明.*「完全访问」：Three$/))
  })

  it('warns when an agent of another kind makes more of the mode it is held to', () => {
    const h = harness()
    const held = h.profiles.save({ name: 'Held', agent: 'hermes', permissions: { mode: 'bypass' } })
    const free = h.profiles.save({ name: 'Free', agent: 'hermes' })
    const file = h.service.export(['agents'])
    for (const agent of file.agents) agent.fields.agent = 'claude'
    // Allowed everything on a kind with no mode for it, Antumi answers for it here already.
    expect(messages(h, file, held.id, 'permission-change')).toEqual([])
    expect(messages(h, file, free.id, 'permission-change')).toEqual([expect.stringMatching(/没有写明权限模式.*「完全访问」/)])
    expect(messages(harness(), file, free.id, 'permission-change')).toEqual([expect.stringMatching(/没有写明权限模式.*「完全访问」/)])
  })

  it('goes by how an agent runs, not by what its mode is called', () => {
    const warned = (from: Record<string, unknown>, to: Record<string, unknown>) => {
      const h = harness()
      const agent = h.profiles.save({ name: 'Dev', agent: 'claude', ...from })
      const file = h.service.export(['agents'])
      Object.assign(file.agents[0]!.fields, to, 'permissions' in to ? { delegationMode: (to.permissions as { mode: string } | null)?.mode ?? null } : {})
      return messages(h, file, agent.id, 'permission-change')
    }
    const held = (mode: string) => ({ permissions: { mode } })
    // It only ever asks there, whatever it is held to.
    expect(warned({ agent: 'openclaw', ...held('auto') }, { agent: 'claude', ...held('acceptEdits') })).toEqual([expect.stringContaining('自动接受文件修改')])
    expect(warned({ agent: 'kiro' }, { agent: 'hermes' })).toEqual([expect.stringMatching(/没有写明.*「自动」/)])
    expect(warned({ agent: 'hermes', ...held('auto') }, held('bypass'))).toEqual([expect.stringContaining('「完全访问」')])
    // Whether a model takes auto is not known here, so another one may be what brings it.
    expect(warned({ model: 'one', ...held('auto') }, { model: 'two' })).toEqual([expect.stringContaining('「自动」')])
    expect(warned(held('auto'), { description: 'Same' })).toEqual([])
    // Held to a mode it has nothing as narrow as, it does not start, let alone wider.
    expect(warned(held('ask'), { agent: 'trae' })).toEqual([])
    expect(warned(held('auto'), { agent: 'dsh' })).toEqual([])
    const made = harness()
    const hermes = made.profiles.save({ name: 'New', agent: 'hermes' })
    expect(messages(harness(), made.service.export(['agents']), hermes.id, 'permission-change')).toEqual([expect.stringContaining('替你批准')])
  })

  it('says of an agent what it does to the teams and group chats here that the file leaves out', async () => {
    const h = harness()
    const dev = h.profiles.save({ name: 'Dev', agent: 'claude', capability: 'develop', permissions: { mode: 'ask' } })
    await h.team.create({ name: 'Here', description: '', instructions: '', leaderId: LEAD, members: [
      { id: LEAD, name: 'Lead', agent: 'claude', capability: 'readOnly', role: '' }, { id: DEV, name: 'Coder', profileId: dev.id, agent: 'claude', capability: 'develop', role: '' }
    ] })
    h.presetService.save({ name: 'Panel', chair: 0, members: [{ agent: 'claude', name: 'One', permissionMode: 'ask' }, { profileId: dev.id, agent: 'claude', name: 'Two' }] })
    const file = h.service.export(['agents'])
    const about = (at = file, code?: string) => messages(h, at, dev.id, code).filter((message) => message.includes('这台电脑上的'))
    expect(about()).toEqual([])
    file.agents[0]!.fields.permissions = null
    file.agents[0]!.fields.delegationMode = null
    expect(about()).toEqual([
      expect.stringMatching(/^导入此配置后，这台电脑上的团队「Here」里.*「完全访问」运行：Lead、Coder$/), expect.stringMatching(/^导入.*群聊配置「Panel」里.*「完全访问」运行：Two$/)
    ])
    // Compared as its own entry once the file has it, and here for if that one cannot be saved.
    expect(about({ ...file, squads: h.service.export(['squads']).squads })).toEqual([
      expect.stringContaining('群聊配置「Panel」'), expect.stringMatching(/^如果文件里的同一个团队没能保存，这台电脑上的团队「Here」里.*「完全访问」运行：Lead、Coder$/)
    ])
    // Another's of the same name, which the user has yet to choose about.
    const other = structuredClone(file)
    other.agents[0]!.sourceId = '88888888-8888-4888-8888-888888888888'
    expect(messages(h, other, other.agents[0]!.sourceId).filter((message) => message.includes('团队「Here」'))).toEqual([expect.stringMatching(/^如果对同名智能体选择覆盖，/)])
  })

  it('files an agent under as much of a group\'s name as a group takes', async () => {
    const source = harness()
    const agent = source.profiles.save({ name: 'New', agent: 'claude' })
    const file = source.service.export(['agents'])
    file.agents[0]!.groupName = `${'长'.repeat(39)}😀${'x'.repeat(15)}`
    const h = harness()
    const { token } = h.service.preview(JSON.stringify(file), { pathMappings: [] })
    expect((await h.service.import({ token, pathMappings: [] })).failed).toEqual([])
    expect(h.profiles.groups().map(({ name }) => name)).toEqual(['长'.repeat(39)])
    expect(h.profiles.list().map(({ id }) => id)).toEqual([agent.id])
  })

  it('takes each agent the user may overwrite at its widest, as they choose one by one', async () => {
    const h = harness()
    h.profiles.save({ name: 'L', agent: 'hermes', permissions: { mode: 'ask' } })
    h.profiles.save({ name: 'D', agent: 'claude', capability: 'develop', permissions: { mode: 'bypass' } })
    const source = harness()
    const lead = source.profiles.save({ name: 'L', agent: 'claude', permissions: { mode: 'ask' } })
    const dev = source.profiles.save({ name: 'D', agent: 'claude', capability: 'develop', permissions: { mode: 'ask' } })
    const team = await source.team.create({ name: 'Team', description: '', instructions: '', leaderId: LEAD, members: [
      { id: LEAD, name: 'Lead', profileId: lead.id, agent: 'claude', capability: 'readOnly', role: '' }, { id: DEV, name: 'Dev', profileId: dev.id, agent: 'claude', capability: 'develop', role: '' }
    ] })
    expect(messages(h, source.service.export(['agents', 'squads']), team.id, 'permission-change')).toEqual(expect.arrayContaining([
      expect.stringMatching(/1 名成员.*「完全访问」/), expect.stringMatching(/「自动」.*：Lead$/), expect.stringMatching(/选择覆盖.*「完全访问」运行：Lead$/)
    ]))
  })

  it('counts a member Antumi answers for as full access, a team that cannot start as none, and names a new leader', async () => {
    const h = harness()
    const one = h.profiles.save({ name: 'H1', agent: 'hermes', capability: 'develop', permissions: { mode: 'auto' } })
    const two = h.profiles.save({ name: 'H2', agent: 'hermes', capability: 'develop', permissions: { mode: 'bypass' } })
    const team = await h.team.create({ name: 'Team', description: '', instructions: '', leaderId: LEAD, members: [
      { id: LEAD, name: 'Lead', agent: 'claude', capability: 'readOnly', role: '' }, { id: DEV, name: 'Dev', profileId: one.id, agent: 'hermes', capability: 'develop', role: '' },
      { id: READ, name: 'Read', agent: 'claude', capability: 'readOnly', role: '' }
    ] })
    const file = h.service.export(['squads'])
    const { fields } = file.squads[0]!
    fields.members[1]!.profileId = two.id
    expect(messages(h, file, team.id, 'permission-change')).toEqual([expect.stringMatching(/1 名成员.*「完全访问」/)])
    fields.members[1]!.profileId = one.id
    fields.leaderId = READ
    expect(messages(h, file, team.id)).toEqual(expect.arrayContaining(['这些成员可以修改文件和运行命令：Read', '队长将改为：Read']))
    fields.leaderId = LEAD
    const saved = h.profiles.list.bind(h.profiles)
    h.profiles.list = () => saved().filter((each) => each.id !== one.id)
    expect(messages(h, file, team.id, 'permission-change')).toContainEqual(expect.stringMatching(/没有写明.*：Dev$/))
  })

  it('says a name is taken here before the import finds out, and drops the team of an agent that stays as it is', async () => {
    const h = harness()
    const dev = h.profiles.save({ name: 'Dev', agent: 'claude', capability: 'develop' })
    const other = h.profiles.save({ name: 'Other', agent: 'claude' })
    const file = h.service.export(['agents'])
    const entry = (id: string) => file.agents.find((agent) => agent.sourceId === id)!
    const both = [entry(other.id), entry(dev.id)]
    file.agents = [both[1]!]
    both[1]!.fields.name = 'Other'
    file.squads.push({ sourceId: '77777777-7777-4777-8777-777777777777', fields: { name: 'Team', description: '', instructions: '', leaderId: LEAD, members: [
      { id: LEAD, name: 'Lead', agent: 'claude', model: null, effort: null, capability: 'readOnly', role: '' }, { id: DEV, name: 'Dev', profileId: dev.id, agent: 'claude', model: null, effort: null, capability: 'develop', role: '' }
    ] } })
    expect(messages(h, file, dev.id, 'conflict')).toEqual([expect.stringContaining('已经用了这个名字')])
    const { token } = h.service.preview(JSON.stringify(file))
    // As the real one does (AgentProfileService.save).
    const save = h.profiles.save.bind(h.profiles)
    h.profiles.save = (fields, id, ...rest) => {
      if (h.profiles.list().some((each) => each.id !== id && each.name === fields.name)) throw new Error('profile-name-taken')
      return save(fields, id, ...rest)
    }
    const result = await h.service.import({ token })
    expect(result.failed.map((each) => each.category).sort()).toEqual(['agents', 'squads'])
    expect(h.team.list()).toEqual([])
    // One renamed before it leaves its old name free.
    both[0]!.fields.name = 'Third'
    file.agents = both
    expect(messages(h, file, dev.id, 'conflict')).toEqual([])
    file.agents = [both[1]!, both[0]!]
    expect(messages(h, file, dev.id, 'conflict')).toHaveLength(1)
    // A new one named as one of here that the file renames only after it.
    both[0]!.fields.name = 'Other'
    both[1]!.fields.name = 'Old dev'
    const fresh = '88888888-8888-4888-8888-888888888888'
    file.squads = []
    file.agents = [{ ...both[1]!, sourceId: fresh, fields: { ...both[1]!.fields, name: 'Dev' } }, both[1]!]
    expect(messages(h, file, fresh, 'conflict')).toEqual([expect.stringContaining('已经用了这个名字')])
    file.agents.reverse()
    expect(messages(h, file, fresh, 'conflict')).toEqual([])
  })

  it('says an agent on a chat platform would be refused, and holds the import to what it said', async () => {
    const h = harness()
    const dev = h.profiles.save({ name: 'Dev', agent: 'claude', capability: 'develop', permissions: { mode: 'ask' }, audience: 'both' })
    const team = await h.team.create({ name: 'Here', description: '', instructions: '', leaderId: LEAD, members: [
      { id: LEAD, name: 'Lead', agent: 'claude', capability: 'readOnly', role: '' }, { id: DEV, name: 'Dev', profileId: dev.id, agent: 'claude', capability: 'develop', role: '' }
    ] })
    const file = h.service.export(['agents', 'squads'])
    file.agents[0]!.fields.audience = 'user'
    file.agents[0]!.fields.permissions = {}
    let connected = true
    h.profiles.channelRefusal = (fields, id) => connected && id === dev.id && fields.audience === 'user' ? 'profile-has-channels' : null
    const { token, items } = h.service.preview(JSON.stringify(file))
    // It stays as it is, so neither it nor its team is said to change.
    expect(items.map(({ sourceId, notes }) => [sourceId, notes.map(({ code }) => code)])).toEqual([[dev.id, ['conflict']], [team.id, ['dependency-missing']]])
    connected = false
    await expect(h.service.import({ token })).rejects.toMatchObject({ reason: 'config-transfer-preview-stale' })
  })

  it('names a team here that stays because its agent in the file is refused', async () => {
    const h = harness()
    const dev = h.profiles.save({ name: 'Dev', agent: 'claude', capability: 'develop', permissions: { mode: 'ask' } })
    const lead = h.profiles.save({ name: 'Lead', agent: 'claude', permissions: { mode: 'ask' } })
    h.profiles.save({ name: 'Taken', agent: 'claude' })
    const team = await h.team.create({ name: 'Here', description: '', instructions: '', leaderId: LEAD, members: [
      { id: LEAD, name: 'Lead', profileId: lead.id, agent: 'claude', capability: 'readOnly', role: '' }, { id: DEV, name: 'Dev', profileId: dev.id, agent: 'claude', capability: 'develop', role: '' }
    ] })
    const file = h.service.export(['agents', 'squads'])
    const entry = (id: string) => file.agents.find((agent) => agent.sourceId === id)!
    file.agents = [entry(dev.id), entry(lead.id)]
    entry(lead.id).fields.name = 'Taken'
    entry(dev.id).fields.permissions = {}
    entry(dev.id).fields.delegationMode = null
    file.squads[0]!.fields.members[1] = { id: DEV, name: 'Dev', agent: 'claude', model: null, effort: null, capability: 'develop', role: '', permissionMode: 'ask' }
    expect(messages(h, file, dev.id, 'permission-change')).toContainEqual(expect.stringMatching(/团队「Here」.*：Lead、Dev$/))
    // Named by its id here, which an earlier import gave the file's: left out all the same.
    const away = '99999999-9999-4999-8999-999999999999'
    h.registry.set('agents', away, lead.id, 'Lead')
    entry(lead.id).sourceId = away
    expect(messages(h, file, team.id, 'dependency-missing')).toEqual([expect.stringContaining('也不会导入')])
    const { token } = h.service.preview(JSON.stringify(file))
    const save = h.profiles.save.bind(h.profiles)
    h.profiles.save = (fields, id, ...rest) => {
      if (fields.name === 'Taken') throw new Error('profile-name-taken')
      return save(fields, id, ...rest)
    }
    const result = await h.service.import({ token })
    expect(result.failed.map(({ category }) => category).sort()).toEqual(['agents', 'squads'])
    expect(h.team.list()[0]?.members[1]?.profileId).toBe(dev.id)
  })

  it('says an agent coordinates only where a save would leave it so', () => {
    const h = harness()
    const agent = h.profiles.save({ name: 'Lead', agent: 'claude', capability: 'develop', coordinator: true })
    const file = h.service.export(['agents'])
    file.agents[0]!.fields.audience = 'channels'
    expect(messages(harness(), file, agent.id).join()).not.toContain('只做协调')
    expect(messages(h, file, agent.id, 'permission-change')).toContainEqual(expect.stringContaining('不再只做协调'))
  })

  it('names the saved agents and providers new members use', async () => {
    const h = harness()
    const secretary = h.profiles.save({ name: 'MySecretary', agent: 'claude' })
    const provider = await h.providers.save({
      id: null, name: 'Paid', preset: 'custom', apiKey: API_KEY, agents: ['claude'],
      anthropic: { baseUrl: 'https://gateway.example.com/anthropic', auth: 'api_key', env: {} }, openai: null,
      models, defaultModel: 'model-one', smallModel: 'model-one', headers: {}, smallJobs: 'off'
    })
    const source = harness()
    const members = [{ name: 'Boss', agent: 'claude' as const, modelProvider: provider.id }, { name: 'Helper', agent: 'claude' as const, profileId: secretary.id }]
    const file = source.service.export()
    const id = '77777777-7777-4777-8777-777777777777'
    file.discussionPresets.push({ sourceId: id, fields: { name: 'Panel', description: '', chair: 0, members } as never })
    file.squads.push({ sourceId: id, fields: { name: 'Team', description: '', instructions: '', leaderId: LEAD, members: members.map((member, at) => ({ ...member, id: [LEAD, DEV][at]!, model: null, effort: null, role: '', capability: 'readOnly' as const })) } })
    for (const category of ['squads', 'discussionPresets']) {
      const notes = h.service.preview(JSON.stringify(file)).items.find((item) => item.category === category)?.notes.map((note) => note.message)
      expect(notes).toEqual(expect.arrayContaining(['成员「Helper」使用：智能体「MySecretary」', '用这台电脑上已保存的 API Key，通过这个服务商运行：「Paid」。成员：Boss']))
    }
  })

  it('says what overwriting an agent would do to the teams with it, and leaves out a team whose agent failed', async () => {
    const h = harness()
    h.profiles.save({ name: 'Dev', agent: 'claude', capability: 'develop', permissions: { mode: 'ask' } })
    const source = harness()
    const dev = source.profiles.save({ name: 'Dev', agent: 'claude', capability: 'develop' })
    const team = await source.team.create({ name: 'Team', description: '', instructions: '', leaderId: LEAD, members: [
      { id: LEAD, name: 'Lead', agent: 'claude', capability: 'readOnly', role: '' }, { id: DEV, name: 'Dev', profileId: dev.id, agent: 'claude', capability: 'develop', role: '' }
    ] })
    const file = source.service.export(['agents', 'squads'])
    expect(messages(h, file, team.id, 'permission-change')).toContainEqual(expect.stringMatching(/选择覆盖.*「完全访问」运行：Lead、Dev$/))
    const target = harness()
    const { token } = target.service.preview(JSON.stringify(file))
    const save = target.profiles.save.bind(target.profiles)
    target.profiles.save = () => { throw new Error('no') }
    const result = await target.service.import({ token })
    target.profiles.save = save
    expect(result.failed).toEqual(expect.arrayContaining([expect.objectContaining({ category: 'squads', error: 'config-transfer-member-missing' })]))
    expect(result.notes).toContainEqual({ code: 'dependency-missing', message: expect.stringMatching(/没有导入.*：Team$/) })
    expect(target.team.list()).toEqual([])
  })

  it('does not warn of fewer servers, fewer people, or a key the user may keep', async () => {
    const h = harness()
    const { content, reviewerId } = await seedSource(h)
    const two = h.profiles.save({ name: 'Two', agent: 'claude', audience: 'both', mcpServers: ['github', 'remote'], permissions: { mode: 'ask' } })
    const file = h.service.export()
    Object.assign(file.agents.find((agent) => agent.sourceId === two.id)!.fields, { audience: 'channels', mcpServers: ['github'] })
    expect(messages(h, file, two.id, 'permission-change')).toEqual([])
    expect(messages(h, file, two.id)).toEqual(expect.arrayContaining(['智能体将改为只给聊天平台里的人用。', '智能体将只使用这些 MCP 服务：github']))
    const moved = JSON.parse(content) as typeof file
    moved.modelProviders[0]!.anthropic!.baseUrl = 'https://elsewhere.example/anthropic'
    h.profiles.save({ name: 'Reviewer', agent: 'claude' }, reviewerId)
    expect(messages(h, moved, reviewerId)).toContainEqual(expect.stringMatching(/选择覆盖则要重新填写）：Gateway$/))
  })

  it('does not warn of permissions a file leaves as they are or tightens', () => {
    const h = harness()
    const agent = h.profiles.save({ name: 'Wide', agent: 'claude', capability: 'develop', description: 'Does it.', permissions: { mode: 'bypass', unattendedDelegation: true, memory: 'direct' } })
    const file = h.service.export(['agents'])
    expect(messages(h, file, agent.id, 'permission-change')).toEqual([])
    file.agents[0]!.fields.permissions = { mode: 'auto' }
    file.agents[0]!.fields.delegationMode = 'auto'
    expect(messages(h, file, agent.id, 'permission-change')).toEqual([])
    Object.assign(file.agents[0]!.fields, { description: 'Does more.', avatar: { mascot: 'frog', color: 'mint' } })
    expect(messages(h, file, agent.id)).toEqual(expect.arrayContaining([expect.stringMatching(/^描述.*将改为：Does more\.$/), expect.stringMatching(/^还会改动：.*头像/)]))
  })

  it('takes an entry another id stands for here as the same one', async () => {
    const source = harness()
    const { content } = await seedSource(source)
    const target = harness()
    for (const name of ['Reviewer', 'Dev']) target.profiles.save({ name, agent: 'claude', capability: 'readOnly' })
    const first = target.service.preview(content)
    const conflicts = first.items.filter((item) => item.action === 'conflict').map((item) => ({ category: item.category, sourceId: item.sourceId, choice: 'overwrite' as const }))
    expect(conflicts.length).toBeGreaterThan(0)
    expect((await target.service.import({ token: first.token, conflicts })).failed).toEqual([])
    const again = target.service.preview(content).items.filter((item) => ['agents', 'squads', 'discussionPresets'].includes(item.category))
    expect(again.flatMap((item) => item.notes.map((note) => note.message)).filter((message) => /改动|委派|改用|服务商运行/.test(message) && !/项目目录/.test(message))).toEqual([])
  })

  it('names the saved values of a server an update would delete', async () => {
    const h = harness()
    const { content } = await seedSource(h)
    const file = JSON.parse(content) as ReturnType<typeof h.service.export>
    const github = file.mcpServers.find((server) => server.name === 'github')!
    const lost = () => messages(h, file, 'github', 'credential-missing').filter((message) => message.includes('会删除'))
    expect(lost()).toEqual([])
    if (github.transport.type === 'stdio') github.transport.envKeys = []
    expect(lost()).toEqual([expect.stringMatching(/：GITHUB_TOKEN$/)])
  })

  it('warns when a file takes away the mode an agent is held to', async () => {
    const h = harness()
    const agent = h.profiles.save({ name: 'Careful', agent: 'claude', permissions: { mode: 'ask' } })
    const file = h.service.export(['agents'])
    delete file.agents[0]!.fields.permissions
    file.agents[0]!.fields.delegationMode = null
    const notes = h.service.preview(JSON.stringify(file)).items.find((item) => item.sourceId === agent.id)?.notes
    expect(notes).toContainEqual({ code: 'permission-change', message: expect.stringContaining('不再限定为「逐次询问」') })
  })

  it('names what an update of a provider, a server or a command\'s project changes', async () => {
    const h = harness()
    const { content } = await seedSource(h)
    const file = JSON.parse(content) as ReturnType<typeof h.service.export>
    const notes = (category: string) => h.service.preview(JSON.stringify(file)).items.filter((item) => item.category === category).flatMap((item) => item.notes.map((note) => note.message))
    expect(notes('modelProviders').filter((message) => message.startsWith('还会改动'))).toEqual([])
    file.modelProviders[0]!.models[0]!.label = 'Other'
    file.modelProviders[0]!.anthropic!.auth = file.modelProviders[0]!.anthropic!.auth === 'api_key' ? 'auth_token' : 'api_key'
    file.mcpServers[0]!.agents = ['codex']
    file.chatCommands[0]!.fields.projectPath = null
    expect(notes('modelProviders')).toEqual(expect.arrayContaining([expect.stringContaining('认证方式'), '还会改动：模型列表。']))
    expect(notes('mcpServers')).toContainEqual(expect.stringMatching(/^可以使用它的 Agent 将改为：Codex/))
    expect(notes('chatCommands')).toContainEqual(expect.stringMatching(/所有会话里都能用.*source.project/))
    // A preset runs at its own addresses, whatever the file says.
    file.modelProviders[0]!.preset = 'deepseek'
    const item = h.service.preview(JSON.stringify(file)).items.find((each) => each.category === 'modelProviders')
    expect(item?.action).toBe('conflict')
    expect(item?.notes.map((note) => note.message).join()).toContain('deepseek.com')
  })

  it('keeps a note within its room however its names read once their marks are shown', async () => {
    const h = harness()
    await h.team.create({ name: 'Team', description: '', instructions: '', leaderId: LEAD, members: [
      { id: LEAD, name: 'Lead', agent: 'claude', capability: 'readOnly', role: '' },
      { id: DEV, name: '\u202e'.repeat(60), agent: 'claude', capability: 'develop', role: 'x'.repeat(600) }
    ] })
    const notes = harness().service.preview(JSON.stringify(h.service.export(['squads']))).items[0]?.notes ?? []
    expect(notes.length).toBeGreaterThan(1)
    expect(notes.every((note) => note.message.length <= 500)).toBe(true)
  })

  it('keeps references to entries the file does not carry, found by their original ids', async () => {
    const source = harness()
    const seeded = await seedSource(source)
    const squadDocument = source.service.export(['squads'])
    const agentDocument = source.service.export(['agents'])
    // The same export without the agent the other one calls: a file that only names it.
    agentDocument.agents = agentDocument.agents.filter((agent) => agent.fields.name !== 'Dev')
    const target = harness()
    const provider = await target.providers.save({
      id: null, name: seeded.provider.name, preset: 'custom', apiKey: 'sk-target-key', agents: ['claude'],
      anthropic: seeded.provider.anthropic, openai: seeded.provider.openai, gemini: seeded.provider.gemini,
      models: seeded.provider.models, defaultModel: seeded.provider.defaultModel, smallModel: seeded.provider.smallModel,
      headers: seeded.provider.headers, smallJobs: seeded.provider.smallJobs
    }, { id: seeded.provider.id })
    const reviewer = source.profiles.list().find((profile) => profile.name === 'Reviewer')
    const dev = source.profiles.list().find((profile) => profile.name === 'Dev')
    const squad = source.squads[0]
    if (!reviewer || !dev || !squad) throw new Error('source seed is incomplete')
    const savedReviewer = target.profiles.save(AgentProfileFields.parse(reviewer), reviewer.id, null, { createWithId: true })
    const savedDev = target.profiles.save(AgentProfileFields.parse(dev), dev.id, null, { createWithId: true })
    const savedSquad = await target.team.create(SquadFields.parse(squad), squad.id)

    // Importing only the team: its members still name the agents and provider this home has.
    const preview = target.service.preview(JSON.stringify(squadDocument))
    const result = await target.service.import({ token: preview.token })
    expect(result.failed).toEqual([])
    const imported = target.squads.find((each) => each.id === savedSquad.id)
    expect(imported?.members.map((member) => [member.profileId, member.modelProvider])).toEqual([
      [savedReviewer.id, provider.id],
      [savedDev.id, undefined]
    ])

    // Importing only the agents: the provider, the callable agent and team stay as this home has them.
    const again = target.service.preview(JSON.stringify(agentDocument))
    const second = await target.service.import({ token: again.token })
    expect(second.failed).toEqual([])
    const importedReviewer = target.profiles.saved(savedReviewer.id)
    expect(importedReviewer).toMatchObject({
      modelProvider: provider.id,
      callableProfiles: [savedDev.id],
      callableSquads: [savedSquad.id]
    })
  })

  it('prefers an exact id to a saved overwrite mapping', async () => {
    const source = harness()
    const { content, provider } = await seedSource(source)
    const bundle = ConfigTransferBundle.parse(JSON.parse(content))
    const target = harness()
    const direct = await target.providers.save({
      id: null, name: 'A different local name', preset: 'custom', apiKey: 'sk-target-key', agents: ['claude'],
      anthropic: provider.anthropic, openai: provider.openai, gemini: provider.gemini,
      models: provider.models, defaultModel: provider.defaultModel, smallModel: provider.smallModel
    }, { id: provider.id })
    const other = await target.providers.save({
      id: null, name: 'Somewhere else', preset: 'custom', apiKey: 'sk-other-key', agents: ['claude'],
      anthropic: provider.anthropic, openai: provider.openai, gemini: provider.gemini,
      models: provider.models, defaultModel: provider.defaultModel, smallModel: provider.smallModel
    })
    // A mapping recorded by an older import must not beat the id the file itself names.
    target.registry.set('modelProviders', bundle.modelProviders[0]!.sourceId, other.id, other.name)
    const preview = target.service.preview(content)
    const item = preview.items.find((entry) => entry.category === 'modelProviders' && entry.sourceId === provider.id)
    expect(item).toMatchObject({ action: 'update', targetId: direct.id })
    const result = await target.service.import({ token: preview.token })
    expect(result.failed).toEqual([])
    expect(target.providers.list().find((entry) => entry.id === direct.id)?.name).toBe(provider.name)
    expect(target.providers.list().find((entry) => entry.id === other.id)?.name).toBe('Somewhere else')
  })

  it('refuses a file whose entries would write the same target', async () => {
    const source = harness()
    const first = await source.providers.save({
      id: null, name: 'First', preset: 'custom', apiKey: 'sk-first', agents: ['claude'],
      anthropic: { baseUrl: 'https://first.example.com', auth: 'api_key', env: {} }, openai: null,
      models, defaultModel: 'model-one', smallModel: 'model-one'
    })
    const second = await source.providers.save({
      id: null, name: 'Second', preset: 'custom', apiKey: 'sk-second', agents: ['claude'],
      anthropic: { baseUrl: 'https://second.example.com', auth: 'api_key', env: {} }, openai: null,
      models, defaultModel: 'model-one', smallModel: 'model-one'
    })
    const content = JSON.stringify(source.service.export(['modelProviders']))
    const target = harness()
    await target.providers.save({
      id: null, name: 'First here', preset: 'custom', apiKey: 'sk-local', agents: ['claude'],
      anthropic: { baseUrl: 'https://first.example.com', auth: 'api_key', env: {} }, openai: null,
      models, defaultModel: 'model-one', smallModel: 'model-one'
    }, { id: first.id })
    target.registry.set('modelProviders', second.id, first.id, 'First here')
    expect(() => target.service.preview(content)).toThrow(expect.objectContaining({ reason: 'config-transfer-target-collision' }))
  })

  it('asks before an unmapped MCP folder replaces a local server, and clears its secrets only when overwritten', async () => {
    const source = harness()
    await source.mcp.save({
      name: 'github', previousName: null, enabled: true, agents: ['claude'],
      transport: { type: 'stdio', command: 'npx', args: ['-y', 'server-github'], cwd: '/source/mcp', env: [{ key: 'GITHUB_TOKEN', value: 'source-token' }] }
    })
    const content = JSON.stringify(source.service.export(['mcpServers']))
    const target = harness()
    await target.mcp.save({
      name: 'github', previousName: null, enabled: true, agents: ['claude'],
      transport: { type: 'stdio', command: 'npx', args: ['-y', 'server-github'], cwd: null, env: [{ key: 'GITHUB_TOKEN', value: 'local-token' }] }
    })
    await target.mcp.setEnabled('github', true)
    const preview = target.service.preview(content)
    expect(preview.items[0]).toMatchObject({ action: 'conflict' })
    expect(preview.items[0]?.notes).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: 'transport-disabled' }),
      expect.objectContaining({ code: 'conflict', message: expect.stringContaining('1 项值') })
    ]))
    const kept = await target.service.import({ token: preview.token })
    expect(kept.skipped).toEqual([expect.objectContaining({ category: 'mcpServers', reason: 'conflict-kept' })])
    expect(target.mcp.list().find((server) => server.name === 'github')?.enabled).toBe(true)
    expect(target.mcp.resolve('github')?.transport).toEqual(expect.objectContaining({ env: { GITHUB_TOKEN: 'local-token' } }))

    const again = target.service.preview(content)
    const result = await target.service.import({ token: again.token, conflicts: [{ category: 'mcpServers', sourceId: 'github', choice: 'overwrite' }] })
    expect(result.failed).toEqual([])
    expect(target.mcp.list().find((server) => server.name === 'github')?.enabled).toBe(false)
    expect(target.mcp.resolve('github')?.transport).toEqual(expect.objectContaining({ env: {} }))
  })

  it('keeps a local MCP secret when the imported folder is mapped to where it already runs', async () => {
    const source = harness()
    await source.mcp.save({
      name: 'github', previousName: null, enabled: true, agents: ['claude'],
      transport: { type: 'stdio', command: 'npx', args: ['-y', 'server-github'], cwd: '/source/mcp', env: [{ key: 'GITHUB_TOKEN', value: 'source-token' }] }
    })
    const content = JSON.stringify(source.service.export(['mcpServers']))
    const target = harness()
    target.knownPaths.add('/target/mcp')
    await target.mcp.save({
      name: 'github', previousName: null, enabled: true, agents: ['claude'],
      transport: { type: 'stdio', command: 'npx', args: ['-y', 'server-github'], cwd: '/target/mcp', env: [{ key: 'GITHUB_TOKEN', value: 'local-token' }] }
    })
    await target.mcp.setEnabled('github', true)
    const pathMappings = [{ from: '/source/mcp', to: '/target/mcp' }]
    const preview = target.service.preview(content, { pathMappings })
    expect(preview.items[0]?.notes).not.toEqual(expect.arrayContaining([expect.objectContaining({ code: 'transport-disabled' })]))
    const result = await target.service.import({ token: preview.token, pathMappings })
    expect(result.failed).toEqual([])
    expect(target.mcp.resolve('github')?.transport).toMatchObject({ cwd: '/target/mcp', env: { GITHUB_TOKEN: 'local-token' } })
    expect(target.mcp.list().find((server) => server.name === 'github')?.enabled).toBe(true)
  })

  it('reports a server that changes only its agents as one that will start disabled', async () => {
    const source = harness()
    await source.mcp.save({
      name: 'github', previousName: null, enabled: true, agents: ['claude'],
      transport: { type: 'stdio', command: 'npx', args: ['-y', 'server-github'], cwd: null, env: [{ key: 'GITHUB_TOKEN', value: 'source-token' }] }
    })
    const content = JSON.stringify(source.service.export(['mcpServers']))
    const target = harness()
    await target.mcp.save({
      name: 'github', previousName: null, enabled: true, agents: ['codex'],
      transport: { type: 'stdio', command: 'npx', args: ['-y', 'server-github'], cwd: null, env: [{ key: 'GITHUB_TOKEN', value: 'local-token' }] }
    })
    await target.mcp.setEnabled('github', true)
    const preview = target.service.preview(content)
    expect(preview.items[0]?.notes).toEqual(expect.arrayContaining([expect.objectContaining({ code: 'transport-disabled' })]))
    const result = await target.service.import({ token: preview.token })
    expect(result.failed).toEqual([])
    expect(target.mcp.list().find((server) => server.name === 'github')?.enabled).toBe(false)
  })

  it('keeps two teams or providers that share a name under their own ids, with references whole', async () => {
    const source = harness()
    const first = await source.providers.save({
      id: null, name: 'Gateway', preset: 'custom', apiKey: 'sk-first', agents: ['claude'],
      anthropic: { baseUrl: 'https://first.example.com', auth: 'api_key', env: {} }, openai: null,
      models, defaultModel: 'model-one', smallModel: 'model-one'
    })
    const second = await source.providers.save({
      id: null, name: 'Gateway', preset: 'custom', apiKey: 'sk-second', agents: ['claude'],
      anthropic: { baseUrl: 'https://second.example.com', auth: 'api_key', env: {} }, openai: null,
      models, defaultModel: 'model-one', smallModel: 'model-one'
    })
    const agent = source.profiles.save({ name: 'Dev', agent: 'claude', capability: 'develop', modelProvider: second.id })
    await source.team.create({
      name: 'Team', leaderId: LEAD,
      members: [
        { id: LEAD, name: 'Lead', agent: 'claude', capability: 'readOnly', role: '', modelProvider: second.id },
        { id: DEV, profileId: agent.id, name: 'Developer', agent: 'claude', capability: 'develop', role: '', modelProvider: second.id }
      ]
    })
    await source.team.create({
      name: 'Team', leaderId: LEAD,
      members: [
        { id: LEAD, name: 'Lead', agent: 'claude', capability: 'readOnly', role: '' },
        { id: DEV, profileId: agent.id, name: 'Developer', agent: 'claude', capability: 'develop', role: '' }
      ]
    })
    const bundle = source.service.export()
    expect(bundle.modelProviders.map((provider) => provider.sourceId)).toEqual([first.id, second.id])
    expect(bundle.squads).toHaveLength(2)

    const target = harness()
    const preview = target.service.preview(JSON.stringify(bundle))
    expect(preview.items.filter((item) => item.action === 'create')).toHaveLength(preview.items.length)
    const result = await target.service.import({ token: preview.token })
    expect(result.failed).toEqual([])
    expect(target.providers.list().map((provider) => provider.id).sort()).toEqual([first.id, second.id].sort())
    expect(target.squads).toHaveLength(2)
    expect(target.profiles.list()[0]?.modelProvider).toBe(second.id)
    for (const squad of target.squads) expect(squad.members.find((member) => member.id === DEV)?.profileId).toBe(agent.id)
    expect(target.squads.filter((squad) => squad.members.every((member) => member.modelProvider === second.id))).toHaveLength(1)
  })

  it('reports only request headers this home is missing, comparing their names', async () => {
    const source = harness()
    await source.providers.save({
      id: null, name: 'Gateway', preset: 'custom', apiKey: 'sk-source', agents: ['claude'],
      anthropic: { baseUrl: 'https://gateway.example.com', auth: 'api_key', env: {} }, openai: null,
      models, defaultModel: 'model-one', smallModel: 'model-one',
      headers: { 'X-Client': 'source-value', 'X-Missing': 'source-value' }
    })
    const content = JSON.stringify(source.service.export(['modelProviders']))
    const target = harness()
    await target.providers.save({
      id: null, name: 'Gateway', preset: 'custom', apiKey: 'sk-target', agents: ['claude'],
      anthropic: { baseUrl: 'https://gateway.example.com', auth: 'api_key', env: {} }, openai: null,
      models, defaultModel: 'model-one', smallModel: 'model-one',
      headers: { 'X-Client': 'local-value', 'X-Other': 'local-value' }
    }, { id: source.providers.list()[0]!.id })
    const preview = target.service.preview(content)
    const headerNotes = preview.items[0]?.notes.filter((note) => note.code === 'credential-missing' && note.message.includes('请求头'))
    expect(headerNotes).toEqual([expect.objectContaining({ message: expect.stringContaining('1 项') })])
    const result = await target.service.import({ token: preview.token })
    const importNotes = result.notes.filter((note) => note.code === 'credential-missing' && note.message.includes('请求头需要'))
    expect(importNotes).toEqual([expect.objectContaining({ message: expect.stringContaining('1 项') })])
  })

  it('warns before importing broad permissions and checks nothing on disk while previewing', () => {
    const source = harness()
    source.profiles.save({
      name: 'Privileged', agent: 'codex', capability: 'develop',
      permissions: { mode: 'bypass', unattendedDelegation: true, memory: 'direct' }
    })
    const content = JSON.stringify(source.service.export(['agents']))
    const target = harness()
    const preview = target.service.preview(content)
    const notes = preview.items[0]?.notes.filter((note) => note.code === 'permission-change')
    expect(notes).toEqual([
      expect.objectContaining({ message: expect.stringContaining('完全访问') }),
      expect.objectContaining({ message: expect.stringContaining('可以修改文件和运行命令') }),
      expect.objectContaining({ message: expect.stringContaining('无人值守委派') }),
      expect.objectContaining({ message: expect.stringContaining('直接写入记忆') })
    ])
    expect(target.checkedPaths).toEqual([])
    expect(target.profiles.list()).toEqual([])
    expect(target.providers.list()).toEqual([])
    expect(target.squads).toEqual([])
  })

  it('round-trips an export larger than the old two megabyte file limit', async () => {
    const source = harness()
    source.commandStore.batch(() => {
      for (let index = 0; index < 150; index++) {
        source.commandStore.save({ name: `cmd-${index}`, description: '', prompt: 'a'.repeat(20_000), projectPath: null })
      }
    })
    const bundle = source.service.export(['chatCommands'])
    const content = JSON.stringify(bundle, null, 2)
    expect(Buffer.byteLength(content, 'utf8')).toBeGreaterThan(2 * 1024 * 1024)

    const target = harness()
    const preview = target.service.preview(content)
    const result = await target.service.import({ token: preview.token })
    expect(result.failed).toEqual([])
    expect(result.imported).toHaveLength(150)
    expect(target.commands).toHaveLength(150)
  })

  it('reserves encoded space for the paths actually carried by the export', () => {
    const source = harness()
    const prompt = '\u0001'.repeat(20_000)
    source.commandStore.batch(() => {
      for (let index = 0; index < 140; index++) {
        source.commandStore.save({ name: `cmd-${index}`, description: '', prompt, projectPath: null })
      }
    })
    for (let index = 0; index < 500; index++) {
      const projectPaths = Array.from({ length: 4 }, (_, folder) => `/项目/${index}/${folder}`)
      source.profiles.save({ name: `agent-${index}`, agent: 'codex', projectPaths })
    }

    expect(source.service.export(['chatCommands']).chatCommands).toHaveLength(140)
    expect(() => source.service.export(['agents', 'chatCommands'])).toThrow(expect.objectContaining({ reason: 'config-transfer-too-large' }))
  })
})
