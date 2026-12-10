import { describe, expect, it } from 'vitest'
import { getPageMeta } from './pages'

describe('blog page SEO title', () => {
  it('uses the journal name in Spanish', () => {
    expect(getPageMeta('/journal').title).toBe('Diario de un ingeniero en tiempos de IA | Sebastián Soraire')
  })

  it('uses the journal name in English', () => {
    expect(getPageMeta('/en/journal').title).toBe("An Engineer's Journal in the Age of AI | Sebastián Soraire")
  })
})
