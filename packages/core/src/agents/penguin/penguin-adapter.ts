import path from 'node:path'
import type { AgentAdapter, AgentStage } from '../agent-adapter'
import { AcpDriver } from '../acp/acp-driver'
import { penguinBridgeCommand } from '../../penguin-bridge-command'
import { penguinDialect } from './penguin-dialect'
import { detectPenguin } from './penguin-cli'

// Which AMSP Session each ACP Session became is remembered in the conversation's own folder
// under Antumi's sessions root: a later stage of the same conversation (the process stopped when
// it was idle) reads it back on session/load and continues the same AMSP Session.
const sessionsFile = (stage: AgentStage): string => path.join(stage.sessionsRoot, stage.conversationId, 'penguin', 'sessions.json')

// Antumi speaks ACP with a bridge of its own (penguin-bridge-main.ts) that drives the Agent API
// (AMSP) of the PenguinHarness server running on this computer. The Agent keeps its own model,
// workspace, skills and MCP servers; the bridge continues the conversation by the AMSP Session id
// its first stream named, remembered across stages so a resumed conversation resumes there.
export const penguin: AgentAdapter = {
  kind: 'penguin',
  // The bridge takes no per-session MCP servers and offers none of Antumi's own MCP tools.
  createDriver: (stageId, { mcp, userMcp, ...options }) => new AcpDriver(penguinDialect, stageId, options),
  command: () => {
    const bridge = penguinBridgeCommand()
    return { command: bridge.command, args: bridge.args, env: { ...bridge.env } }
  },
  permissionModes: Object.keys(penguinDialect.modes),
  fallbackMode: 'ask',
  session: { preassignedId: false, folderBound: true, nativeFork: 'none' },
  startTimeoutMs: 30_000,
  mcpApproval: 'antumi',
  launch: {
    // The Agent keeps its own tools: Antumi's MCP server and the user's are not sent anywhere.
    mcp: (server) => server,
    prepare: async (stage) => ({ env: { PENGUIN_ACP_SESSIONS_FILE: sessionsFile(stage) } }),
    ready: async () => {}
  },
  detect: detectPenguin,
  discovery: { commands: ['penguin'], applications: {} }
}
