import { RSS_PATH } from '@/lib/metadata'
import { absoluteURL, siteDescription, siteTitle } from '@/lib/site'
import { getFeedItems, type FeedItem } from '@/lib/syndication'
import { createXMLResponse, escapeXML } from '@/lib/xml'

export const dynamic = 'force-dynamic'

const renderItem = ({ authors, description, image, publishedAt, title, url }: FeedItem) =>
  [
    '<item>',
    `<title>${escapeXML(title)}</title>`,
    `<link>${escapeXML(url)}</link>`,
    `<guid isPermaLink="true">${escapeXML(url)}</guid>`,
    `<pubDate>${new Date(publishedAt).toUTCString()}</pubDate>`,
    ...authors.map((author) => `<dc:creator>${escapeXML(author)}</dc:creator>`),
    description ? `<description>${escapeXML(description)}</description>` : '',
    image
      ? `<enclosure url="${escapeXML(image.url)}" length="${image.size}" type="${escapeXML(image.type)}"/>`
      : '',
    '</item>',
  ].join('')

export async function GET() {
  const items = await getFeedItems()

  return createXMLResponse(
    [
      '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
      '<channel>',
      `<title>${escapeXML(siteTitle)}</title>`,
      `<link>${absoluteURL('/')}</link>`,
      `<description>${escapeXML(siteDescription)}</description>`,
      '<language>id</language>',
      `<atom:link href="${absoluteURL(RSS_PATH)}" rel="self" type="application/rss+xml"/>`,
      ...items.map(renderItem),
      '</channel>',
      '</rss>',
    ].join('\n'),
    'application/rss+xml',
  )
}
