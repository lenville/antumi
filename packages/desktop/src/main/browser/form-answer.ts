// What a form can be sent as. Chromium keeps it, with what was sent, in the state of the page that
// answered, and sends both again to load that page again.
const FORM_TYPES = ['application/x-www-form-urlencoded', 'multipart/form-data', 'text/plain'].map((type) => Buffer.from(type, 'utf16le'))

// Whether to load a page again may send a form, by the state the history keeps of it: yes where
// that is not known, or where the page only has such words in it.
export function mayResendForm(pageState: string | undefined): boolean {
  if (!pageState) return true
  const kept = Buffer.from(pageState, 'base64')
  return FORM_TYPES.some((type) => kept.includes(type))
}
