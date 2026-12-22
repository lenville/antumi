import { afterEach, describe, expect, it } from 'vitest'
import { setLocale } from './i18n'
import { colon, joinClauses, joinSemicolons, labelValue, parenthesized } from './text-punctuation'
import { chosenText } from './approval-choice-text'

describe('punctuation that joins interface text follows the interface language', () => {
  afterEach(() => setLocale('zh-CN'))

  it('keeps the full-width marks in Chinese', () => {
    setLocale('zh-CN')
    expect(labelValue('名称', '值')).toBe('名称：值')
    expect(parenthesized('3')).toBe('（3）')
    expect(colon()).toBe('：')
    expect(joinClauses(['甲', false, '乙'])).toBe('甲，乙')
    expect(joinSemicolons(['甲', '乙'])).toBe('甲；乙')
  })

  it('uses ASCII marks with ordinary spacing in English', () => {
    setLocale('en')
    expect(labelValue('Name', 'value')).toBe('Name: value')
    expect(`Members${parenthesized('3')}`).toBe('Members (3)')
    expect(colon()).toBe(': ')
    expect(joinClauses(['a', null, 'b'])).toBe('a, b')
    expect(joinSemicolons(['a', 'b'])).toBe('a; b')
  })

  it('words a remembered approval without Chinese punctuation in English', () => {
    const item = {
      chosen: 'x',
      choices: [{ id: 'x', decision: 'allow', grants: [{ scope: 'run', tool: 'Bash', kind: 'command', values: ['ls'], behavior: 'allow' }] }]
    }
    setLocale('en')
    expect(chosenText(item as never)).not.toMatch(/[：，；（）]/)
    setLocale('zh-CN')
    expect(chosenText(item as never)).toMatch(/，/)
  })
})
