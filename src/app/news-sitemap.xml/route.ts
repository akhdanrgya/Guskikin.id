import { siteName } from '@/lib/site'
import { getRecentNews } from '@/lib/syndication'
import { createXMLResponse, escapeXML } from '@/lib/xml'

export const dynamic = 'force-dynamic'

export async function GET() {
  const records = await getRecentNews()

  return createXMLResponse(
    [
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">',
      ...records.map(({ publishedAt, title, url }) =>
        [
          '<url>',
          `<loc>${escapeXML(url)}</loc>`,
          '<news:news>',
          `<news:publication><news:name>${siteName}</news:name><news:language>id</news:language></news:publication>`,
          `<news:publication_date>${publishedAt}</news:publication_date>`,
          `<news:title>${escapeXML(title)}</news:title>`,
          '</news:news>',
          '</url>',
        ].join(''),
      ),
      '</urlset>',
    ].join('\n'),
  )
}
