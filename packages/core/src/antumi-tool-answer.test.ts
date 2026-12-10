import { describe, expect, it } from 'vitest'
import { MANAGEMENT_TOOLS, type ChatItem } from '@antumi/protocol'
import { antumiToolAnswer } from './antumi-tool-answer'

const asking = (name: string) => ({ kind: 'approval', requestId: 'r1', tool: `mcp__antumi__${name}`, title: name, detail: '', decisions: ['allow', 'deny'], resolution: null }) as unknown as ChatItem

describe('antumiToolAnswer', () => {
  it('allows what acts inside Antumi', () => {
    expect(antumiToolAnswer(asking(MANAGEMENT_TOOLS.skillList))).toEqual({ decision: 'allow' })
  })

  it('leaves to the agent\'s mode what reaches outside or starts a run nobody watches', () => {
    for (const name of [MANAGEMENT_TOOLS.skillSearch, MANAGEMENT_TOOLS.skillInstall, MANAGEMENT_TOOLS.scheduleCreate, MANAGEMENT_TOOLS.scheduleUpdate, MANAGEMENT_TOOLS.routineCreate, MANAGEMENT_TOOLS.routineUpdate]) {
      expect(antumiToolAnswer(asking(name)), name).toBeNull()
    }
  })
})
