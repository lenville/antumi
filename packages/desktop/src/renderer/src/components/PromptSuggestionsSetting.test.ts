import { describe, expect, it } from 'vitest'
import { promptSuggestionsShown } from './PromptSuggestionsSetting'

describe('promptSuggestionsShown', () => {
  it('always offers Claude Code its switch, and other agents theirs only from a core that keeps one each', () => {
    expect(promptSuggestionsShown('claude', {})).toBe(true)
    expect(promptSuggestionsShown('codex', {})).toBe(false)
    expect(promptSuggestionsShown('codex', { promptSuggestionsByAgent: { claude: true, codex: false } })).toBe(true)
  })
})
