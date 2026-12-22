import { execFile } from 'node:child_process'
import { createInterface } from 'node:readline'
import { promisify } from 'node:util'
import { z } from 'zod'
import { penguinCommand } from './agents/penguin/penguin-cli'
import { PenguinBridge, sameFolder } from './agents/penguin/penguin-bridge'

// What an agent stage runs for PenguinHarness: the bridge between the ACP Antumi speaks on stdio
// and the local server's Agent API (AMSP). The connection is found the way a person would: the
// `penguin` CLI lists the Agents, an Agent with API access on is picked (PENGUIN_AGENT_API_ID
// names one), its API status gives the real base URL, and the key comes from PENGUIN_AGENT_KEY (or
// is left out when the Agent allows keyless access).
//
// The run request names only a Session and its input: the folder a conversation works in is the
// Workspace on the Agent's API tab, fixed for the Session. So the stage starts only where that
// Workspace is this process's working folder (the stage's), and refuses otherwise with a message
// saying what to set, rather than letting the Agent work in another folder.

const execute = promisify(execFile)

async function penguin(args: readonly string[]): Promise<string> {
  const launch = await penguinCommand(args)
  if (!launch) throw new Error('未找到 penguin 命令，请确认 PenguinHarness 已安装并在 PATH 中')
  const result = await execute(launch.file, launch.args, { env: launch.env, timeout: 15_000, maxBuffer: 1024 * 1024, windowsHide: true })
  return result.stdout
}

const AgentRow = z.looseObject({ agentId: z.string(), apiEnabled: z.boolean().catch(false) })
const ApiStatus = z.looseObject({
  agent: z.string(),
  baseUrl: z.string(),
  api: z.looseObject({ enabled: z.boolean(), open: z.boolean().catch(false), approvalMode: z.string().catch(''), workspace: z.string().nullable().catch(null), keys: z.array(z.unknown()).catch([]) }),
  serverEnabled: z.boolean().catch(true)
})

type Connection = { baseUrl: string; agentId: string; apiKey: string | null }

async function resolveConnection(): Promise<Connection> {
  let agentId = process.env.PENGUIN_AGENT_API_ID?.trim() ?? ''
  if (!agentId) {
    let rows: z.infer<typeof AgentRow>[] = []
    try {
      rows = z.array(AgentRow).parse(JSON.parse(await penguin(['agent', 'ls', '--json'])))
    } catch (error) {
      throw new Error(`读不到 PenguinHarness 的 Agent 列表（penguin agent ls）：${error instanceof Error ? error.message : String(error)}。请确认 PenguinHarness 已安装并在 PATH 中`)
    }
    const enabled = rows.filter((row) => row.apiEnabled)
    const first = enabled[0]
    if (!first) throw new Error('PenguinHarness 里还没有开启 API 访问的 Agent。请在目标 Agent 的「API」标签页打开「Enable API access」并生成 key，或设置环境变量 PENGUIN_AGENT_API_ID 指定 Agent')
    agentId = first.agentId
  }
  let status: z.infer<typeof ApiStatus>
  try {
    status = ApiStatus.parse(JSON.parse(await penguin(['agent', 'api', 'status', '--agent-id', agentId, '--json'])))
  } catch (error) {
    throw new Error(`读取 Agent API 状态失败（${agentId}）：${error instanceof Error ? error.message : String(error)}`)
  }
  if (!status.serverEnabled) throw new Error('PenguinHarness 服务器的 Agent API 已关闭：请在 设置 → 服务器 → Agent API 打开')
  if (!status.api.enabled) throw new Error(`Agent ${status.agent} 的 API 访问未开启：请在它的「API」标签页打开「Enable API access」，或用环境变量 PENGUIN_AGENT_API_ID 指定别的 Agent`)
  const cwd = process.cwd()
  if (status.api.workspace === null) {
    throw new Error(`该 Agent 的 Agent API 没有设置工作区（新会话会在临时目录里运行），当前 Antumi 的工作目录是 ${cwd}。请到该 Agent 的「API」标签页把 Workspace 设为这个目录后再试`)
  }
  if (!sameFolder(status.api.workspace, cwd)) {
    throw new Error(`该 Agent 的 Agent API 工作区是 ${status.api.workspace}，当前 Antumi 的工作目录是 ${cwd}，两者不一致：Agent 会在别的目录里工作。请到该 Agent 的「API」标签页把 Workspace 设为当前目录后再试`)
  }
  const apiKey = process.env.PENGUIN_AGENT_KEY?.trim() || null
  if (!apiKey && !status.api.open) throw new Error(`缺少 API key：请在 Agent ${status.agent} 的「API」标签页「Keys」下生成一个，并把它设为本机环境变量 PENGUIN_AGENT_KEY`)
  const baseUrl = process.env.PENGUIN_AGENT_API_URL?.trim() || status.baseUrl
  return { baseUrl, agentId: status.agent, apiKey }
}

const write = (frame: unknown) => { process.stdout.write(`${JSON.stringify(frame)}\n`) }

async function start(): Promise<PenguinBridge> {
  const connection = await resolveConnection()
  return new PenguinBridge({
    ...connection,
    sessionsFile: process.env.PENGUIN_ACP_SESSIONS_FILE?.trim() || undefined,
    send: write
  })
}

const bridge = await start().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
  process.exit(1)
})

const lines = createInterface({ input: process.stdin })
lines.on('line', (line) => {
  if (!line.trim()) return
  let frame: unknown
  try { frame = JSON.parse(line) } catch { return }
  // Not awaited: an answer to a permission request must get through while a prompt runs.
  void bridge.receive(frame)
})
lines.on('close', () => process.exit(0))
process.on('SIGTERM', () => process.exit(0))
process.on('SIGINT', () => process.exit(0))
