import { describe, expect, it } from 'vitest'
import { UserInputs } from './user-input'

describe('UserInputs', () => {
  it('tells core of the user\'s clicks and keys at most once a second, never of an agent\'s or of scrolling', () => {
    const inputs = new UserInputs()
    expect(inputs.note('t', 'mouseDown', false, 0)).toBe(true)
    expect(inputs.note('t', 'keyDown', false, 500)).toBe(false)
    expect(inputs.note('t', 'keyDown', false, 1_000)).toBe(true)
    expect(inputs.note('t', 'mouseWheel', false, 5_000)).toBe(false)
    expect(inputs.note('t', 'mouseDown', true, 5_000)).toBe(false)
  })

  it('gives the user the tab a link they just clicked opens, not one an agent or the page opened', () => {
    const inputs = new UserInputs()
    inputs.note('t', 'mouseDown', false, 10_000)
    // A click core was not told of, within the second, still counts.
    expect(inputs.note('t', 'mouseDown', false, 10_500)).toBe(false)
    expect(inputs.opensForUser('t', false, 12_400)).toMatchObject({ byUser: true })
    expect(inputs.opensForUser('t', false, 10_300)).toMatchObject({ byUser: true })
    expect(inputs.opensForUser('t', true, 10_300)).toBeNull()
    expect(inputs.opensForUser('t', false, 13_000)).toBeNull()
    expect(inputs.opensForUser('other', false, 10_300)).toBeNull()
    inputs.forget('t')
    expect(inputs.opensForUser('t', false, 10_300)).toBeNull()
  })

  it('lets a key open one tab, once however long held, and a window only when it presses a button', () => {
    const inputs = new UserInputs()
    const press = (key: string, isAutoRepeat = false) => inputs.key('t', { type: 'keyDown', key, isAutoRepeat }, false, 0)
    const credit = () => inputs.opensForUser('t', false, 1)
    for (const modifier of ['Shift', 'Control', 'Alt', 'Meta']) press(modifier)
    expect(credit()).toBeNull()
    press('v')
    expect(credit()).toEqual({ byUser: true, key: true, popup: false, left: 1 })
    for (const key of ['Enter', ' ']) {
      press(key)
      expect(credit()).toMatchObject({ key: true, popup: true, left: 1 })
    }
    credit()!.left = 0
    press(' ', true)
    expect(credit()).toBeNull()
    inputs.note('t', 'mouseDown', false, 0)
    expect(credit()).toEqual({ byUser: true, key: false, popup: true, left: 3 })
    // A key pressed before the page answers the click takes nothing from it.
    press('Tab')
    expect(credit()).toEqual({ byUser: true, key: false, popup: true, left: 3 })
    credit()!.left = 0
    expect(credit()).toMatchObject({ key: true, left: 1 })
  })
})
