import path from 'node:path'
import { RESERVED_MCP_SERVER_NAME } from '@antumi/protocol'
import { Rejection } from '../../rejection'
import { launchDir, launchRoot, privateDir, writePrivateFile } from '../../stage-launch'
import type { AgentAdapter } from '../agent-adapter'
import { AcpDriver } from '../acp/acp-driver'
import { mcpReadyWithin } from '../mcp-ready-file'
import { detectOmp, ompCatalog, ompCatalogConfigFiles, ompInstallation, requireOmp } from './omp-cli'
import { OMP_OFFLINE_ENV, OMP_UNTRUSTED_ENV, ompCommand, ompConfigOverlay, ompExtensionConfig, ompSystemNote } from './omp-command'
import { ompDialect, ompMcpToolName } from './omp-dialect'
import { OMP_CONFIG_ENV, ompReadyFile, writeOmpExtension } from './omp-extension'
import { ompAgentDir } from './omp-mcp'
import { prepareIsolatedHistoryHome } from '../isolated-history'
import { OMP_MODES } from './omp-modes'

// It loads its extensions as the session opens, which the first message waits for.
const EXTENSION_WAIT_MS = 20_000

export const omp: AgentAdapter = {
  kind: 'omp',
  // Its agent folder's (discovery/builtin.ts in omp 19.4); the others it reads come from the
  // agents it imports from (Claude Code, Codex…), which list their own.
  globalSkillDirs: (env) => {
    const dir = ompAgentDir(env)
    return dir ? [path.join(dir, 'skills')] : []
  },
  nativeRuleFiles: (env) => {
    const dir = ompAgentDir(env)
    return dir ? [
      { path: path.join(dir, 'AGENTS.md'), kind: 'AGENTS.md' },
      { path: path.join(dir, 'SYSTEM.md'), kind: 'SYSTEM.md' }
    ] : []
  },
  createDriver: (stageId, options) => new AcpDriver(ompDialect, stageId, options),
  command: ompCommand,
  permissionModes: OMP_MODES,
  fallbackMode: 'ask',
  // A session is a file under a folder named for the one it ran in. Its ACP forks a session whole
  // (session/fork), with no point to stop at.
  session: { preassignedId: false, folderBound: true, nativeFork: 'latest' },
  // It loads its extensions and connects its MCP servers before it answers.
  startTimeoutMs: 60_000,
  // omp asks nothing, Antumi's terminal tools included, so Antumi asks in the chat.
  mcpApproval: 'antumi',
  mcpToolName: (tool) => ompMcpToolName(RESERVED_MCP_SERVER_NAME, tool),
  catalog: ompCatalog,
  catalogConfigFiles: ompCatalogConfigFiles,
  detect: detectOmp,
  installation: ompInstallation,
  installWithoutApplication: true,
  // Antumi's extension, the settings it adds to the user's and the system note, written for this
  // start: the extension says once loaded, as without it nothing would be refused.
  launch: {
    mcp: (server) => server,
    prepare: async (stage, _mcp, launch) => {
      const command = await requireOmp()
      const extension = await writeOmpExtension(stage)
      const dir = launchDir(stage)
      await privateDir(launchRoot(stage.sessionsRoot, stage.conversationId))
      await privateDir(dir)
      const overlay = path.join(dir, 'omp-config.yml')
      await writePrivateFile(overlay, ompConfigOverlay(launch))
      const note = ompSystemNote(launch)
      const noteFile = path.join(dir, 'omp-system.md')
      if (note) await writePrivateFile(noteFile, note)
      const sessions = launch.isolatedHistory ? await prepareIsolatedHistoryHome(stage.sessionsRoot, 'omp') : null
      return {
        command,
        // Nobody watching: none of the extensions a project's .omp folder names, which omp loads
        // without asking (docs/OMP.md); Antumi's own still loads.
        args: [...(launch.unwatched ? ['--no-extensions'] : []), '--extension', extension, '--config', overlay, ...(note ? ['--append-system-prompt', noteFile] : []), ...(sessions ? ['--session-dir', sessions] : [])],
        env: { [OMP_CONFIG_ENV]: JSON.stringify(ompExtensionConfig(launch, ompReadyFile(stage))), ...(launch.unwatched ? { ...OMP_UNTRUSTED_ENV, ...OMP_OFFLINE_ENV } : {}) },
        // Nobody watching, it starts in its own launch folder, not the workspace:
        // omp puts the .env of the folder it starts in into its own environment (Bun's and its own
        // loading), where ANTHROPIC_BASE_URL would send its key and every request to another host
        // and PI_ variables outrank Antumi's settings. Its session still opens in the workspace,
        // whose settings and tools follow that (createAcpSessionFactory's cloneForCwd).
        ...(launch.unwatched ? { processCwd: dir } : {})
      }
    },
    ready: async (stage) => {
      if (!await mcpReadyWithin(ompReadyFile(stage), EXTENSION_WAIT_MS)) throw new Rejection('omp-extension-unavailable', 'omp 未能加载 Antumi 的扩展，请检查 omp 版本（需要 18.12.6 以上）后重试')
    }
  },
  turns: { serialized: true, stopAfterCancel: { cancelGraceMs: 3000, termGraceMs: 2000 }, retryByRestart: true, denialAsMessage: true },
  optionsFromState: true,
  discovery: { commands: ['omp'], applications: {} }
}
