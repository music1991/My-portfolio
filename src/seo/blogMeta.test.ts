import { describe, expect, it } from 'vitest'
import { getPageMeta } from './pages'

describe('blog page SEO title', () => {
  it('uses the journal name in Spanish', () => {
    expect(getPageMeta('/blog').title).toBe('Diario de un ingeniero en tiempos de IA | Sebastián Soraire')
  })

  it('uses the journal name in English', () => {
    expect(getPageMeta('/en/blog').title).toBe("An Engineer's Journal in the Age of AI | Sebastián Soraire")
  })
})
