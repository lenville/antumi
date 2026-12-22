import type { AgentDescriptor } from './agent-descriptor'

// PenguinHarness runs an Agent inside its own local server and serves it over its Agent API (AMSP):
// one run per message, the conversation continued by the Session id its stream names. Antumi's
// bridge (core agents/penguin/penguin-bridge.ts) speaks ACP to Antumi on one side and AMSP on the
// other, as CodeArts' does with its local server. The approval mode and the model are the ones set
// on the Agent's API tab, so Antumi has one mode only and no model catalog of its own.
export const penguin: AgentDescriptor = {
  translations: { en: {
    modes: {
      ask: { label: 'Default', description: "Runs as the Agent's API tab says: its approval mode decides what asks" }
    },
    environment: {
      role: 'Runs a PenguinHarness Agent over its local Agent API in chat. Other Agents can be used without it.',
      install: 'Install PenguinHarness (https://penguin.ooo) and turn on API access on the Agent’s API tab',
      signIn: 'Generate an API key on the Agent’s API tab and set PENGUIN_AGENT_KEY, or allow keyless access'
    },
    usageWhere: 'See the Cost center in PenguinHarness'
  } },
  label: 'PenguinHarness',
  cli: 'penguin',
  setup: 'provider',
  modes: {
    ask: { label: '默认', description: '按该 Agent 在 PenguinHarness「API」标签页的审批设置运行（always-ask 时每个工具调用都会询问）' }
  },
  startModes: ['ask'],
  defaultStartMode: 'ask',
  discussionMode: 'ask',
  readOnlyMode: 'ask',
  // The approval mode, model and workspace are the Agent's own API settings: Antumi cannot make
  // it read-only, its Agent keeps its own memory, and it takes none of Antumi's MCP tools.
  capabilities: { keepsOwnMemory: true, readOnly: false, unattended: false, bypass: false, autoMode: false, pathMentions: false, optionsWhileBusy: false, skills: false, userMcp: false, antumiMcp: false, modelProviders: [], accounts: false },
  environment: {
    role: '聊天界面通过 PenguinHarness 的本机 Agent API 运行指定 Agent；没装也可以使用其他 Agent。',
    install: '安装 PenguinHarness（https://penguin.ooo），并在目标 Agent 的「API」标签页开启 API 访问',
    signIn: '在目标 Agent 的「API」标签页生成 key 并设到环境变量 PENGUIN_AGENT_KEY，或开启免 key 访问'
  },
  usageWhere: '在 PenguinHarness 的成本中心查看'
}
