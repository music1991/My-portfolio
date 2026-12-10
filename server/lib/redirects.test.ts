import { describe, expect, it } from 'vitest'
import { legacyRedirect } from './redirects.cjs'

describe('legacy URL redirects', () => {
  it('sends the old journal URL to /journal in both languages', () => {
    expect(legacyRedirect('/blog', '')).toBe('/journal')
    expect(legacyRedirect('/en/blog', '')).toBe('/en/journal')
  })

  it('keeps the query string, so links to a post still open it', () => {
    expect(legacyRedirect('/blog', '?nota=tdd')).toBe('/journal?nota=tdd')
    expect(legacyRedirect('/en/blog/', '?nota=chequeos-seguridad')).toBe('/en/journal?nota=chequeos-seguridad')
  })

  it('leaves every other path alone', () => {
    expect(legacyRedirect('/journal', '')).toBeNull()
    expect(legacyRedirect('/about', '')).toBeNull()
    expect(legacyRedirect('/blogs', '')).toBeNull()
  })
})
