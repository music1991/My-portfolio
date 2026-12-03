import type { PageMeta } from './pages'
import { pageUrlPath } from './pages'
import { DEFAULT_LANGUAGE, LANGUAGES, absoluteUrl } from './site'

/** sitemap.xml for the indexable pages, each with its hreflang alternates. `lastmod` is YYYY-MM-DD. */
export const renderSitemap = (pages: PageMeta[], lastmod: string) => {
  const urls = pages
    .filter(page => page.indexable)
    .map(page => {
      const alternates = [
        ...LANGUAGES.map(lang => ({ hreflang: lang, href: absoluteUrl(pageUrlPath({ path: page.path, lang })) })),
        { hreflang: 'x-default', href: absoluteUrl(pageUrlPath({ path: page.path, lang: DEFAULT_LANGUAGE })) },
      ]
      return [
        '  <url>',
        `    <loc>${absoluteUrl(pageUrlPath(page))}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        ...alternates.map(a => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`),
        '  </url>',
      ].join('\n')
    })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n')
}
