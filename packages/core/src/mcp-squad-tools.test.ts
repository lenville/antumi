import { describe, expect, it, vi } from 'vitest'
import { SquadRun, createRpcClient, type RpcConnection } from '@antumi/protocol'
import { createMcpHandler } from './mcp-server'
import { squadToolsOverCore } from './mcp-squad-tools'

const id = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`
const run = SquadRun.parse({ id: id(5), taskId: 'task', leaderConversationId: id(6), state: 'running', permissionMode: 'ask', allowBypass: false, summary: null, works: [], createdAt: 0, updatedAt: 0,
  squad: { id: id(7), name: 'Team', leaderId: id(1), archivedAt: null, createdAt: 0, updatedAt: 0, members: [
    { id: id(1), name: 'Lead', agent: 'claude', capability: 'readOnly' }, { id: id(2), name: 'Dev', agent: 'codex', capability: 'develop' }
  ] }
})
describe('squad MCP', () => {
  it('exposes coordination tools in a read-only coordinator, with only roster for members', async () => {
    const client = createRpcClient(() => {})
    const rpc: RpcConnection = { ...client, features: ['squads', 'squad-steer'], close: () => {}, closed: new Promise(() => {}) }
    const withCore = async <T>(action: (connection: RpcConnection) => Promise<T>) => action(rpc)
    const call = vi.spyOn(rpc, 'call').mockResolvedValue({ ok: true })
    expect(squadToolsOverCore(withCore, id(6), run, ['squads']).some((tool) => tool.spec.name === 'antumi_squad_steer')).toBe(false)
    const tools = squadToolsOverCore(withCore, id(6), run, rpc.features)
    const handler = createMcpHandler({ planOnly: true, preview: async () => {}, squad: tools })
    const list = await handler(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }))
    expect(JSON.stringify(list)).toContain('antumi_squad_dispatch')
    expect(squadToolsOverCore(withCore, id(9), run, rpc.features).map((tool) => tool.spec.name)).toEqual(['antumi_squad_roster'])
    expect(JSON.stringify(list)).toContain('antumi_squad_steer')
    const steer = tools.find((tool) => tool.spec.name === 'antumi_squad_steer')!
    expect((await steer.run({ workId: id(3), text: ' ' })).isError).toBe(true)
    expect(call).not.toHaveBeenCalled()
    expect((await steer.run({ id: id(9), workId: id(3), text: ' keep API ' })).isError).toBe(false)
    expect(call).toHaveBeenCalledWith('squads.steer', { id: id(6), workId: id(3), text: 'keep API' })
    call.mockRejectedValueOnce(new Error('不能插话'))
    expect(await steer.run({ workId: id(3), text: 'update' })).toMatchObject({ isError: true, content: [{ text: '不能插话' }] })
    const dispatch = tools.find((tool) => tool.spec.name === 'antumi_squad_dispatch')!
    expect((await dispatch.run({ memberId: 'not-an-id' })).isError).toBe(true)
  })
})
