import { describe, expect, it } from 'vitest'
import { mayResendForm } from './form-answer'

const state = (text: string) => Buffer.concat([Buffer.from([1, 0, 0, 0]), Buffer.from(text, 'utf16le')]).toString('base64')

describe('mayResendForm', () => {
  it('knows a page that answered a form from one that was only opened', () => {
    expect(mayResendForm(state('https://shop.example/cart'))).toBe(false)
    expect(mayResendForm(state('https://shop.example/pay application/x-www-form-urlencoded'))).toBe(true)
    expect(mayResendForm(state('https://shop.example/pay multipart/form-data; boundary=x'))).toBe(true)
    expect(mayResendForm(state('https://shop.example/pay text/plain'))).toBe(true)
  })

  it('takes one it knows nothing of for one that did', () => {
    expect(mayResendForm(undefined)).toBe(true)
    expect(mayResendForm('')).toBe(true)
  })
})
