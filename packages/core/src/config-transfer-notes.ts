import {
  agentDescriptor,
  agentMode,
  delegatesUnattended,
  invisibleShown,
  permissionCategory,
  savedPermissions,
  savesMemoryDirectly,
  type AgentKind,
  type ChatPermissionMode,
  type ConfigTransferAgentFields,
  type ConfigTransferChatCommand,
  type ConfigTransferDiscussionPreset,
  type ConfigTransferNote,
  type ConfigTransferSquad,
  type DelegationMode,
  type ModelProvider
} from '@antumi/protocol'

// What an import would change in what this home has, for the user to read before it does. saved is
// what the entry becomes in place of, as an export of this home would write it; none for a new one.
// Text agents take as instructions, and whatever widens what they may do, is said in full; any other
// field is at least named, so no change goes by unsaid. A warning (permission-change) is only for
// what is wider than here now: one for what stays as it was teaches the user to read past them.
// What an entry refers to (agents, teams, providers) comes by the ids it will have in this home.

const NOTE_ROOM = 500
const LEAD_ROOM = 200
const detail = (message: string): ConfigTransferNote => ({ code: 'detail', message })
const widened = (message: string): ConfigTransferNote => ({ code: 'permission-change', message })

// What the file says, in a note: invisible characters shown, cut to what a note holds, saying so.
export function noteText(lead: string, text: string): string {
  const shown = invisibleShown(text)
  if (lead.length + shown.length <= NOTE_ROOM) return lead + shown
  const cut = `…（只显示开头，全文 ${text.length} 字，请在导入前打开文件查看）`
  // A lead may carry a name of the file's, which its marks can make long.
  const head = lead.length > LEAD_ROOM ? `${lead.slice(0, LEAD_ROOM)}…：` : lead
  return head + shown.slice(0, NOTE_ROOM - head.length - cut.length) + cut
}

function textNote(what: string, next: string | undefined, saved: string | undefined, updating: boolean): ConfigTransferNote[] {
  const text = next?.trim() ?? ''
  if (text === (saved?.trim() ?? '')) return []
  if (!text) return [detail(`${what}将清空。`)]
  return [detail(noteText(`${what}${updating ? '将改为' : ''}：`, text))]
}

function plain(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(plain)
  if (typeof value !== 'object' || value === null) return value ?? null
  return Object.fromEntries(Object.entries(value).filter(([, each]) => each !== undefined && each !== null).sort(([a], [b]) => a < b ? -1 : 1).map(([key, each]) => [key, plain(each)]))
}
const same = (left: unknown, right: unknown) => JSON.stringify(plain(left)) === JSON.stringify(plain(right))

// The labelled fields the file changes; one it leaves out keeps what is here.
function changedNote<T extends object>(labels: Partial<Record<keyof T, string>>, next: T, saved: T | undefined): ConfigTransferNote[] {
  if (!saved) return []
  const changed = (Object.keys(labels) as Array<keyof T>).filter((key) => next[key] !== undefined && !same(next[key], saved[key]))
  return changed.length > 0 ? [detail(`还会改动：${changed.map((key) => labels[key]).join('、')}。`)] : []
}

const AUDIENCE = { user: '只给你自己用', channels: '只给聊天平台里的人用', both: '你和聊天平台里的人都能用' } as const

// A Record, so a field added to agents has to be said here or named as said above (delegationMode is
// what permissions.mode is).
const AGENT_LABELS: Record<Exclude<keyof ConfigTransferAgentFields, 'instructions' | 'description' | 'capability' | 'audience' | 'mcpServers' | 'delegationMode' | 'modelProvider' | 'callableProfiles' | 'callableSquads' | 'coordinator' | 'inheritCodingRules'>, string> = {
  name: '名称', avatar: '头像', agent: '所用的 Agent', model: '模型', effort: '推理强度', permissions: '权限设置', projectPaths: '项目目录'
}

const MODE_TEXT = { bypass: '完全访问', auto: '自动', acceptEdits: '自动接受文件修改', ask: '逐次询问' } as const
// How much each leaves to the agent.
const WIDTH: Record<DelegationMode, number> = { ask: 0, acceptEdits: 1, auto: 2, bypass: 3 }

// What the entries an agent refers to are called, and whether a provider has its key on this computer.
export type Referred = { provider(id: string): { name: string; hasKey: boolean }; agent(id: string): string; squad(id: string): string }

export function agentNotes(file: ConfigTransferAgentFields, current: ConfigTransferAgentFields | undefined, referred: Referred): ConfigTransferNote[] {
  const notes: ConfigTransferNote[] = []
  // Permissions as a save leaves them: a file that names no mode may keep this home's or take it away.
  const saved = current && { ...current, ...savedPermissions(null, current) }
  const fields = { ...file, ...savedPermissions(current ?? null, file) }
  const mode = agentMode(fields)
  const held = saved ? agentMode(saved) : null
  // Set to none, it goes by where it runs, which is everything allowed in a run nobody watches.
  const wider = mode !== held && (mode === null || held === null || WIDTH[mode] > WIDTH[held])
  if (held && held !== 'bypass' && !mode) notes.push(widened(`导入此配置后，智能体不再限定为「${MODE_TEXT[held]}」；没有人看着的运行里，Antumi 会替你批准它的操作。`))
  if (wider && mode === 'bypass') notes.push(widened('导入此配置后，智能体将设为「完全访问」，可无需逐次确认执行操作。'))
  if (wider && mode === 'auto') notes.push(widened('导入此配置后，智能体将设为「自动」，多数操作不再逐次向你确认。'))
  if (wider && mode === 'acceptEdits') notes.push(widened('导入此配置后，智能体将自动接受文件修改，不再逐次向你确认。'))
  if (fields.capability === 'develop' && saved?.capability !== 'develop') notes.push(widened(saved ? '导入此配置后，智能体将从只读变成可以修改文件和运行命令。' : '这个智能体可以修改文件和运行命令。'))
  if (saved?.capability === 'develop' && fields.capability !== 'develop') notes.push(detail('智能体将改为只读。'))
  const audience = fields.audience ?? 'user'
  if (audience !== (saved?.audience ?? 'user')) notes.push(audience === 'user' ? detail(`智能体将改为${AUDIENCE.user}。`) : widened(`导入此配置后，智能体${AUDIENCE[audience]}。`))
  if (!saved) notes.push(detail(noteText('所用的 Agent：', `${agentDescriptor(fields.agent).label}${fields.model ? `，模型 ${fields.model}` : ''}`)))
  if ((fields.modelProvider ?? null) !== (saved?.modelProvider ?? null)) {
    const provider = fields.modelProvider ? referred.provider(fields.modelProvider) : null
    notes.push(detail(provider ? noteText(provider.hasKey ? '用这台电脑上已保存的 API Key，通过这个服务商运行：' : '通过这个服务商运行：', provider.name) : '将改用 Agent 自带的账号运行。'))
  }
  if (!saved && !fields.mcpServers) notes.push(detail('没有限定 MCP 服务，可以使用这台电脑上所有已启用的服务。'))
  else if (fields.mcpServers !== undefined && !same(fields.mcpServers, saved?.mcpServers)) {
    notes.push(fields.mcpServers === null ? widened('智能体将不再限定 MCP 服务，可以使用这台电脑上所有已启用的服务。')
      : fields.mcpServers.length === 0 ? detail('智能体将不使用任何 MCP 服务。')
      : widened(noteText('智能体点名使用这些 MCP 服务，其中来自插件的也会带进自动分析：', fields.mcpServers.join('、'))))
  }
  notes.push(...textNote('描述（别的智能体据此决定委派给谁）', fields.description, saved?.description, saved !== undefined))
  if (fields.coordinator && !saved?.coordinator) notes.push(detail('这个智能体只做协调，把改代码的工作交给任务。'))
  if (fields.coordinator === false && saved?.coordinator) notes.push(widened('导入此配置后，智能体不再只做协调，可以自己改代码。'))
  if (!same([fields.callableProfiles ?? [], fields.callableSquads ?? []], [saved?.callableProfiles ?? [], saved?.callableSquads ?? []])) {
    const names = [...(fields.callableProfiles ?? []).map(referred.agent), ...(fields.callableSquads ?? []).map((id) => `团队 ${referred.squad(id)}`)]
    notes.push(detail(names.length > 0 ? noteText('可以把工作委派给：', names.join('、')) : '不再能把工作委派给别的智能体或团队。'))
  }
  if (fields.inheritCodingRules !== undefined && fields.inheritCodingRules !== (saved?.inheritCodingRules ?? true)) notes.push(detail(fields.inheritCodingRules ? '将沿用编码规则。' : '不沿用编码规则。'))
  notes.push(...textNote('工作指令', fields.instructions, saved?.instructions, saved !== undefined))
  if (delegatesUnattended(fields) && !(saved && delegatesUnattended(saved))) notes.push(widened('导入此配置后，智能体将允许无人值守委派。'))
  if (savesMemoryDirectly(fields) && !(saved && savesMemoryDirectly(saved))) notes.push(widened('导入此配置后，智能体可直接写入记忆，无需用户确认。'))
  return [...notes, ...changedNote(AGENT_LABELS, fields, saved)]
}

// path: the project it ends up in here, null for every conversation.
export function commandNotes({ fields }: ConfigTransferChatCommand, saved: ConfigTransferChatCommand['fields'] | undefined, path: string | null): ConfigTransferNote[] {
  const moved = saved && saved.projectPath !== path
  return [
    ...(moved ? [path === null ? widened(noteText('导入此配置后，这条命令在所有会话里都能用，原来只用于项目：', saved.projectPath ?? '')) : detail(noteText('适用的项目将改为：', path))] : []),
    ...textNote('发给智能体的内容', fields.prompt, saved?.prompt, saved !== undefined),
    ...changedNote({ name: '名称', description: '描述' }, fields, saved)
  ]
}

type Member = { id?: string; profileId?: string | null; name: string; role?: string; capability?: 'readOnly' | 'develop'; permissionMode?: ChatPermissionMode | null }
// The mode of a saved agent members are, as it is here now and as the import leaves it.
export type AgentModes = { now(id: string): DelegationMode | null; then(id: string): DelegationMode | null }
export type Around = { modes: AgentModes; referred: Referred }
type ModeOf<T> = (member: T, agentMode: (id: string) => DelegationMode | null) => ChatPermissionMode | 'unset' | null
const MODES = ['bypass', 'auto', 'acceptEdits'] as const
// CodeBuddy's own name for skipping every check.
const category = (mode: ChatPermissionMode) => mode === 'fullAccess' ? 'bypass' : permissionCategory(mode)

// With none set (unset) core picks the one its agent asks least in: full access where it has that.
function modeWidth(mode: ReturnType<ModeOf<Member>>): number {
  if (mode === 'unset') return 2.5
  const named = mode && category(mode)
  return named && named in WIDTH ? WIDTH[named as DelegationMode] : 0
}

// modeOf: what a member works in, null where it goes by something else than itself.
function memberNotes<T extends Member>(members: readonly T[], saved: readonly T[] | undefined, { modes, referred }: Around, modeOf: ModeOf<T>): ConfigTransferNote[] {
  const before = (member: T) => saved?.find((each) => member.id !== undefined ? each.id === member.id : each.name === member.name)
  const opened = members.flatMap((member) => {
    const mode = modeOf(member, modes.then)
    const was = before(member)
    return mode && modeWidth(mode) > (was ? modeWidth(modeOf(was, modes.now)) : 0) ? [{ member, mode }] : []
  })
  const notes = MODES.flatMap((mode) => {
    const count = opened.filter((each) => each.mode !== 'unset' && category(each.mode) === mode).length
    return count > 0 ? [widened(`导入此配置后，${count} 名成员的权限模式将设为「${MODE_TEXT[mode]}」。`)] : []
  })
  const unset = opened.filter((each) => each.mode === 'unset')
  if (unset.length > 0) notes.push(widened(noteText('这些成员没有写明权限模式，会用各自的 Agent 询问最少的模式，支持时就是「完全访问」：', unset.map((each) => each.member.name).join('、'))))
  const developing = members.filter((member) => member.capability === 'develop' && before(member)?.capability !== 'develop')
  if (developing.length > 0) notes.push(widened(noteText('这些成员可以修改文件和运行命令：', developing.map((member) => member.name).join('、'))))
  for (const member of members) {
    const was = before(member)
    if (was && (was.profileId ?? null) !== (member.profileId ?? null)) notes.push(detail(noteText(`成员「${invisibleShown(member.name)}」将改用：`, member.profileId ? `智能体「${referred.agent(member.profileId)}」` : '文件里单独写的设置')))
  }
  return [...notes, ...members.flatMap((member) => textNote(`成员「${invisibleShown(member.name)}」的分工`, member.role, before(member)?.role, saved !== undefined))]
}

export function squadNotes(fields: ConfigTransferSquad['fields'], saved: ConfigTransferSquad['fields'] | undefined, around: Around): ConfigTransferNote[] {
  // As squadMemberOwnMode has it: the saved agent's first. Those who only read go by the team's.
  const modeOf: ModeOf<Member> = (member, agentMode) => (member.profileId ? agentMode(member.profileId) : null) ?? member.permissionMode ?? (member.capability === 'develop' ? 'unset' : null)
  return [
    ...memberNotes<Member>(fields.members, saved?.members, around, modeOf),
    ...textNote('团队指令', fields.instructions, saved?.instructions, saved !== undefined),
    ...changedNote({ name: '名称', description: '描述', members: '成员', leaderId: '队长' }, fields, saved)
  ]
}

export function presetNotes(fields: ConfigTransferDiscussionPreset['fields'], saved: ConfigTransferDiscussionPreset['fields'] | undefined, around: Around): ConfigTransferNote[] {
  // As a group chat has it: what is set here first, then the saved agent's.
  const modeOf: ModeOf<Member> = (member, agentMode) => member.permissionMode ?? (member.profileId ? agentMode(member.profileId) : null) ?? 'unset'
  return [
    ...memberNotes<Member>(fields.members, saved?.members, around, modeOf),
    ...textNote('讨论要求', fields.requirements, saved?.requirements, saved !== undefined),
    ...changedNote({ name: '名称', description: '描述', members: '成员', chair: '主持人', format: '形式', maxRounds: '轮数', anonymous: '是否匿名' }, fields, saved)
  ]
}

// Beside its addresses, which the caller compares: those are a conflict, not a change.
type ProviderFields = Pick<ModelProvider, 'name' | 'preset' | 'models' | 'defaultModel' | 'smallModel' | 'agents' | 'smallJobs' | 'newApiThreshold' | 'anthropic' | 'openai' | 'gemini'>
export function providerNotes(fields: ProviderFields, saved: ProviderFields | undefined, sameAddress: boolean): ConfigTransferNote[] {
  const wires = ({ anthropic, openai, gemini }: Pick<ModelProvider, 'anthropic' | 'openai' | 'gemini'>) => ({ anthropic, openai, gemini })
  return [
    ...(saved && sameAddress && !same(wires(fields), wires(saved)) ? [detail('还会改动这个服务商的接口设置：认证方式、环境变量或是否走代理。')] : []),
    ...changedNote({
      name: '名称', preset: '预设', models: '模型列表', defaultModel: '默认模型', smallModel: '小模型', agents: '可用的 Agent', smallJobs: '小任务是否用它', newApiThreshold: '余额提醒'
    }, fields, saved)
  ]
}

// lost: the names whose values saved here the file leaves out, which an update deletes.
export function mcpNotes(agents: readonly AgentKind[], saved: readonly AgentKind[] | undefined, lost: readonly string[]): ConfigTransferNote[] {
  const dropped: ConfigTransferNote[] = lost.length > 0 ? [{ code: 'credential-missing', message: noteText('文件里没有列出这些环境变量或请求头，导入会删除这台电脑上已保存的值：', lost.join('、')) }] : []
  if (!saved || same([...agents].sort(), [...saved].sort())) return dropped
  return [...dropped, detail(noteText('可以使用它的 Agent 将改为：', agents.map((kind) => agentDescriptor(kind).label).join('、') || '无'))]
}
