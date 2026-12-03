import { describe, expect, it } from 'vitest'
import { getMeta, listPages } from './pages'
import { renderSitemap } from './sitemap'

describe('sitemap', () => {
  it('lists each indexable page once per language with its alternates', () => {
    const xml = renderSitemap([getMeta('/about', 'en')], '2026-12-03')

    expect(xml).toBe(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
        '  <url>',
        '    <loc>https://ing-soraire.24studio.net/en/about</loc>',
        '    <lastmod>2026-12-03</lastmod>',
        '    <xhtml:link rel="alternate" hreflang="es" href="https://ing-soraire.24studio.net/about" />',
        '    <xhtml:link rel="alternate" hreflang="en" href="https://ing-soraire.24studio.net/en/about" />',
        '    <xhtml:link rel="alternate" hreflang="x-default" href="https://ing-soraire.24studio.net/about" />',
        '  </url>',
        '</urlset>',
        '',
      ].join('\n'),
    )
  })

  it('leaves non-indexable pages out', () => {
    const xml = renderSitemap([getMeta('/missing', 'es')], '2026-12-03')
    expect(xml).not.toContain('<url>')
  })

  it('covers every pre-rendered page: 4 routes x 2 languages', () => {
    const xml = renderSitemap(listPages(), '2026-12-03')
    expect(xml.match(/<loc>/g)).toHaveLength(8)
  })
})
