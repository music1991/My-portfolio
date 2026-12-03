import type { PageMeta } from './pages'
import { alternateUrls, pageUrlPath } from './pages'
import { absoluteUrl } from './site'

/** sitemap.xml for the indexable pages, each with its hreflang alternates. `lastmod` is YYYY-MM-DD. */
export const renderSitemap = (pages: PageMeta[], lastmod: string) => {
  const urls = pages
    .filter(page => page.indexable)
    .map(page => {
      return [
        '  <url>',
        `    <loc>${absoluteUrl(pageUrlPath(page))}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        ...alternateUrls(page.path).map(a => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`),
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
