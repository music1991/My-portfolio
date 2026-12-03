import { describe, expect, it } from 'vitest'
import { getPageMeta, listPages } from './pages'
import { renderSeoTags } from './render'

const tagsFor = (pathname: string) => renderSeoTags(getPageMeta(pathname))

describe('page meta by URL', () => {
  it.each([
    ['/about', 'es', '/about'],
    ['/en/about', 'en', '/about'],
    ['/en', 'en', '/'],
  ])('resolves %s as the %s page %s (Spanish at the root, English under /en)', (url, lang, path) => {
    expect(getPageMeta(url)).toMatchObject({ lang, path, indexable: true })
  })

  it('gives every pre-rendered page its own title and description', () => {
    const pages = listPages()
    expect(new Set(pages.map(page => page.title)).size).toBe(pages.length)
    expect(new Set(pages.map(page => page.description)).size).toBe(pages.length)
  })

  it('ignores a trailing slash', () => {
    expect(getPageMeta('/en/contact/')).toMatchObject({ lang: 'en', path: '/contact' })
  })

  it('does not mistake a path that merely starts with "en" for English', () => {
    expect(getPageMeta('/english')).toMatchObject({ lang: 'es', path: '/english', indexable: false })
  })

  it('marks unknown routes as a non-indexable "not found" page', () => {
    expect(getPageMeta('/en/nope')).toMatchObject({ title: 'Page Not Found | Sebastián Soraire', indexable: false })
  })
})

describe('SEO head tags', () => {
  it('points the canonical URL at the page itself', () => {
    expect(tagsFor('/en/about')).toContain(
      '<link rel="canonical" href="https://ing-soraire.24studio.net/en/about" data-seo />',
    )
  })

  it('links every language version, with Spanish as x-default', () => {
    const tags = tagsFor('/en/about')
    expect(tags).toContain('hreflang="es" href="https://ing-soraire.24studio.net/about"')
    expect(tags).toContain('hreflang="en" href="https://ing-soraire.24studio.net/en/about"')
    expect(tags).toContain('hreflang="x-default" href="https://ing-soraire.24studio.net/about"')
  })

  it('keeps not-found pages out of the index', () => {
    const tags = tagsFor('/nope')
    expect(tags).toContain('<meta name="robots" content="noindex" data-seo />')
    expect(tags).not.toContain('rel="canonical"')
  })

  it('escapes quotes and markup coming from the copy', () => {
    const page = { ...getPageMeta('/'), description: 'Say "hi" <b>now</b> & then' }
    expect(renderSeoTags(page)).toContain('content="Say &quot;hi&quot; &lt;b&gt;now&lt;/b&gt; &amp; then"')
  })
})
