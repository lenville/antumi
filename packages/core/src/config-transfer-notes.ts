import {
  agentBypassMode,
  agentDescriptor,
  agentMode,
  delegatesUnattended,
  heldMode,
  invisibleShown,
  leastAskingMode,
  permissionCategory,
  restorePermissionMode,
  savedPermissions,
  savesMemoryDirectly,
  squadMemberMode,
  squadReaderMode,
  squadTeamMode,
  startModes,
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
// moves: the file has it at another address, which the user has yet to choose about and which would
// leave that key behind.
type ReferredProvider = { name: string; hasKey: boolean; moves: boolean }
export type Referred = { provider(id: string): ReferredProvider; agent(id: string): string; squad(id: string): string }
const providerLead = ({ hasKey, moves }: ReferredProvider) => !hasKey ? '通过这个服务商运行：'
  : moves ? '通过这个服务商运行（保留本机地址时会用这台电脑上已保存的 API Key，选择覆盖则要重新填写）：'
  : '用这台电脑上已保存的 API Key，通过这个服务商运行：'

// How much a mode leaves to an agent of that kind: the mode itself where it has it, else the next one
// down. None named is the mode its agent asks least in, in a run nobody watches, a team or a group chat.
function widthFor(agent: AgentKind, onProvider: boolean, mode: DelegationMode | null): number {
  const offered = offeredModes(agent, onProvider)
  const own = mode === null ? leastAskingMode(agent, offered) : offered.find((each) => each === restorePermissionMode(agent, mode) || each === mode || category(each) === mode) ?? heldMode({ delegationMode: mode }, offered)
  return own ? modeWidth(own) : 0
}

export function agentNotes(file: ConfigTransferAgentFields, current: ConfigTransferAgentFields | undefined, referred: Referred): ConfigTransferNote[] {
  const notes: ConfigTransferNote[] = []
  // Permissions as a save leaves them: a file that names no mode may keep this home's or take it away.
  const saved = current && { ...current, ...savedPermissions(null, current) }
  const fields = { ...file, ...savedPermissions(current ?? null, file) }
  const mode = agentMode(fields)
  const held = saved ? agentMode(saved) : null
  // Set to none, it goes by where it runs, which is everything allowed in a run nobody watches.
  const width = (of: { agent: AgentKind; modelProvider?: string | null | undefined }, at: DelegationMode | null) => widthFor(of.agent, Boolean(of.modelProvider), at)
  // The same mode is wider under an agent that has it than under one that did not.
  const wider = mode !== held ? mode === null || held === null || WIDTH[mode] > WIDTH[held] : saved !== undefined && width(fields, mode) > width(saved, held)
  if (held && held !== 'bypass' && !mode) notes.push(widened(`导入此配置后，智能体不再限定为「${MODE_TEXT[held]}」；没有人看着的运行里，Antumi 会替你批准它的操作。`))
  if (!mode && width(fields, null) === WIDTH.bypass && (!saved || (!held && wider))) notes.push(widened('没有写明权限模式：在没有人看着的运行、团队和群聊里，会用这个 Agent 询问最少的模式，也就是「完全访问」。'))
  if (wider && mode === 'bypass') notes.push(widened('导入此配置后，智能体将设为「完全访问」，可无需逐次确认执行操作。'))
  if (wider && mode === 'auto') notes.push(widened('导入此配置后，智能体将设为「自动」，多数操作不再逐次向你确认。'))
  if (wider && mode === 'acceptEdits') notes.push(widened('导入此配置后，智能体将自动接受文件修改，不再逐次向你确认。'))
  if (fields.capability === 'develop' && saved?.capability !== 'develop') notes.push(widened(saved ? '导入此配置后，智能体将从只读变成可以修改文件和运行命令。' : '这个智能体可以修改文件和运行命令。'))
  if (saved?.capability === 'develop' && fields.capability !== 'develop') notes.push(detail('智能体将改为只读。'))
  const audience = fields.audience ?? 'user'
  if (audience !== (saved?.audience ?? 'user')) notes.push(audience === 'user' || saved?.audience === 'both' ? detail(`智能体将改为${AUDIENCE[audience]}。`) : widened(`导入此配置后，智能体${AUDIENCE[audience]}。`))
  if (!saved) notes.push(detail(noteText('所用的 Agent：', `${agentDescriptor(fields.agent).label}${fields.model ? `，模型 ${fields.model}` : ''}`)))
  if ((fields.modelProvider ?? null) !== (saved?.modelProvider ?? null)) {
    const provider = fields.modelProvider ? referred.provider(fields.modelProvider) : null
    notes.push(detail(provider ? noteText(providerLead(provider), provider.name) : '将改用 Agent 自带的账号运行。'))
  }
  if (!saved && !fields.mcpServers) notes.push(detail('没有限定 MCP 服务，可以使用这台电脑上所有已启用的服务。'))
  else if (fields.mcpServers !== undefined && !same(fields.mcpServers, saved?.mcpServers)) {
    notes.push(fields.mcpServers === null ? widened('智能体将不再限定 MCP 服务，可以使用这台电脑上所有已启用的服务。')
      : fields.mcpServers.length === 0 ? detail('智能体将不使用任何 MCP 服务。')
      : saved?.mcpServers && fields.mcpServers.every((name) => saved.mcpServers?.includes(name)) ? detail(noteText('智能体将只使用这些 MCP 服务：', fields.mcpServers.join('、')))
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

// Saved agents by their ids here: as they are now, as the import leaves them, and as it does once the
// user takes the file's for every one that is theirs to settle (a conflict).
export type SavedAgent = { name: string; agent: AgentKind; modelProvider?: string | null | undefined; permissions?: ConfigTransferAgentFields['permissions']; delegationMode?: DelegationMode | null | undefined }
export type SavedAgents = Record<'now' | 'then' | 'overwritten', (id: string) => SavedAgent | null>
export type Around = { agents: SavedAgents; referred: Referred }

type Member = { id?: string; profileId?: string | null; name: string; agent: AgentKind; modelProvider?: string | null; role?: string; capability?: 'readOnly' | 'develop'; permissionMode?: ChatPermissionMode | null }
// A member as it would work: mode is what core would start it in, named whether anyone chose that,
// follows whether it only goes along with the rest of its team.
type Seat = { member: Member; mode: ChatPermissionMode; named: boolean; follows: boolean }
type Seating = (agents: (id: string) => SavedAgent | null) => Seat[]
const MODES = ['bypass', 'auto', 'acceptEdits'] as const
// CodeBuddy's own name for skipping every check, and each agent's own for what it stands for.
const category = (mode: ChatPermissionMode) => mode === 'fullAccess' ? 'bypass' : permissionCategory(mode)
function modeWidth(mode: ChatPermissionMode): number {
  const named = category(mode)
  return named in WIDTH ? WIDTH[named as DelegationMode] : 0
}

// What an agent can start in here. auto hangs on its model, which only its catalog tells, so it is
// taken to have it wherever some model does: a warning too many rather than one too few.
function offeredModes(agent: AgentKind, onProvider: boolean): ChatPermissionMode[] {
  const offered = startModes(agent, undefined, null, onProvider)
  return agentDescriptor(agent).capabilities.autoMode && !offered.includes('auto') ? [...offered, 'auto'] : offered
}
const asAgent = (member: Member, saved: SavedAgent | null) => ({ ...member, agent: saved?.agent ?? member.agent, modelProvider: saved ? saved.modelProvider ?? null : member.modelProvider ?? null })

// As a team starts (SquadService): each developer in its own mode, its leader and those who only read
// in the widest of theirs. The start dialog lets full access through, so it counts here.
function squadSeats(fields: ConfigTransferSquad['fields']): Seating {
  return (agents) => {
    const members = fields.members.map((member) => {
      const saved = member.profileId ? agents(member.profileId) : null
      return { member, as: asAgent(member, saved), own: (saved ? agentMode(saved) : null) ?? member.permissionMode ?? null, develops: member.capability === 'develop' && member.id !== fields.leaderId }
    })
    const modeOf = ({ as, own }: (typeof members)[number]) => squadMemberMode({ agent: as.agent, permissionMode: own }, offeredModes(as.agent, Boolean(as.modelProvider)))
    const team = squadTeamMode(members.filter((each) => each.develops).map(modeOf))
    return members.map((each) => ({
      member: each.member, named: each.own !== null, follows: !each.develops,
      mode: each.develops ? modeOf(each) : squadReaderMode(each.as.agent, team, true)
    }))
  }
}

// As a group chat starts (DiscussionService.memberMode): what is set here first, then the saved
// agent's, then the mode its agent asks least in.
function presetSeats(fields: ConfigTransferDiscussionPreset['fields']): Seating {
  return (agents) => fields.members.map((member: Member) => {
    const saved = member.profileId ? agents(member.profileId) : null
    const { agent, modelProvider } = asAgent(member, saved)
    const offered = offeredModes(agent, Boolean(modelProvider)).filter((mode) => agentDescriptor(agent).bypassWithReferences !== false || mode !== agentBypassMode(agent))
    const picked = member.permissionMode ? restorePermissionMode(agent, member.permissionMode) : saved ? heldMode(saved, offered) : null
    return { member, mode: picked ?? leastAskingMode(agent, offered) ?? agentDescriptor(agent).discussionMode, named: picked !== null, follows: false }
  })
}

// The saved member each of the file's stands in place of, none twice: by id, where members have
// one, else by name.
function pairs(members: readonly Member[], saved: readonly Member[]): Map<Member, Member> {
  const left = [...saved]
  return new Map(members.flatMap((member) => {
    const at = left.findIndex((each) => member.id !== undefined ? each.id === member.id : each.name === member.name)
    return at < 0 ? [] : [[member, left.splice(at, 1)[0]!] as const]
  }))
}

function memberNotes(seating: Seating, saved: Seating | undefined, { agents, referred }: Around): ConfigTransferNote[] {
  const before = saved?.(agents.now) ?? []
  const members = seating(agents.then).map((seat) => seat.member)
  const was = pairs(members, before.map((seat) => seat.member))
  const widthBefore = (member: Member) => {
    const seat = before.find((each) => each.member === was.get(member))
    return seat ? modeWidth(seat.mode) : 0
  }
  const opened = (at: SavedAgents['now']) => seating(at).filter((seat) => modeWidth(seat.mode) > widthBefore(seat.member))
  const names = (seats: readonly { member: Member }[]) => seats.map(({ member }) => member.name).join('、')
  const said = opened(agents.then)
  const notes = MODES.flatMap((mode) => {
    const seats = said.filter((seat) => category(seat.mode) === mode)
    const named = seats.filter((seat) => seat.named && !seat.follows)
    const unset = seats.filter((seat) => !seat.named && !seat.follows)
    const following = seats.filter((seat) => seat.follows)
    const text = MODE_TEXT[mode]
    return [
      ...(named.length > 0 ? [widened(`导入此配置后，${named.length} 名成员的权限模式将设为「${text}」。`)] : []),
      ...(unset.length > 0 ? [widened(noteText(`这些成员没有写明权限模式，会用各自的 Agent 询问最少的模式，也就是「${text}」：`, names(unset)))] : []),
      ...(following.length > 0 ? [widened(noteText(`队长和只读成员跟随团队里最宽的权限模式，也会以「${text}」运行，只靠指令约束：`, names(following)))] : [])
    ]
  })
  // An agent whose fate the user has yet to choose is taken above to stay as it is here.
  const more = opened(agents.overwritten).filter((seat) => !said.some((each) => each.member === seat.member && modeWidth(each.mode) >= modeWidth(seat.mode)))
  for (const mode of MODES) {
    const seats = more.filter((seat) => category(seat.mode) === mode)
    if (seats.length > 0) notes.push(widened(noteText(`如果对这里用到的同名智能体选择覆盖，这些成员会以「${MODE_TEXT[mode]}」运行：`, names(seats))))
  }
  const developing = members.filter((member) => member.capability === 'develop' && was.get(member)?.capability !== 'develop')
  if (developing.length > 0) notes.push(widened(noteText('这些成员可以修改文件和运行命令：', names(developing.map((member) => ({ member }))))))
  for (const member of members) {
    const prior = was.get(member)
    if ((prior?.profileId ?? null) !== (member.profileId ?? null)) notes.push(detail(noteText(`成员「${invisibleShown(member.name)}」${prior ? '将改用' : '使用'}：`, member.profileId ? `智能体「${referred.agent(member.profileId)}」` : '文件里单独写的设置')))
  }
  // A member that is a saved agent runs on that agent's provider, which the agent's own entry tells.
  const providers = new Map<string, Member[]>()
  for (const member of members) {
    const id = member.profileId ? null : member.modelProvider ?? null
    const prior = was.get(member)
    if (id && (prior?.profileId || (prior?.modelProvider ?? null) !== id)) providers.set(id, [...(providers.get(id) ?? []), member])
  }
  for (const [id, users] of providers) notes.push(detail(noteText(`${providerLead(referred.provider(id))}${referred.provider(id).name}。成员：`, names(users.map((member) => ({ member }))))))
  return [...notes, ...members.flatMap((member) => textNote(`成员「${invisibleShown(member.name)}」的分工`, member.role, was.get(member)?.role, saved !== undefined))]
}

export function squadNotes(fields: ConfigTransferSquad['fields'], saved: ConfigTransferSquad['fields'] | undefined, around: Around): ConfigTransferNote[] {
  return [
    ...memberNotes(squadSeats(fields), saved && squadSeats(saved), around),
    ...textNote('团队指令', fields.instructions, saved?.instructions, saved !== undefined),
    ...changedNote({ name: '名称', description: '描述', members: '成员', leaderId: '队长' }, fields, saved)
  ]
}

export function presetNotes(fields: ConfigTransferDiscussionPreset['fields'], saved: ConfigTransferDiscussionPreset['fields'] | undefined, around: Around): ConfigTransferNote[] {
  return [
    ...memberNotes(presetSeats(fields), saved && presetSeats(saved), around),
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
