import type { AcpDialect } from '../acp/acp-dialect'

// PenguinHarness's approval mode is the one set on its Agent API tab (allow-all, read-only,
// always-ask or deny-all), not a session mode Antumi can switch: Antumi offers one mode (ask) and
// the bridge asks the user for every call the Agent leaves waiting for an answer. Its model and
// workspace are the Agent's own API settings too.
export const penguinDialect: AcpDialect = {
  name: 'PenguinHarness',
  idPrefix: 'penguin',
  literalSlashPrompt: true,
  modes: { ask: 'ask' }
}
