import type { MetadataRoute } from 'next'

import { getContentPath } from '@/lib/metadata'
import { absoluteURL } from '@/lib/site'
import { getSitemapSections } from '@/lib/syndication'

export const dynamic = 'force-dynamic'

const staticPages = ['/tentang', '/kontak', '/pedoman-media', '/kebijakan-privasi']

const latestUpdate = (records: { updatedAt: string }[]) =>
  records.reduce<string | undefined>(
    (latest, { updatedAt }) => (!latest || updatedAt > latest ? updatedAt : latest),
    undefined,
  )

// A database error is not caught on purpose: crawlers keep the previous sitemap when they
// receive a 500, but would drop pages that are missing from a successful response.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const sections = await getSitemapSections()

  return [
    { lastModified: latestUpdate(sections.flatMap(({ records }) => records)), url: absoluteURL('/') },
    ...sections.flatMap(({ path, records }) => [
      { lastModified: latestUpdate(records), url: absoluteURL(`/${path}`) },
      ...records.map((record) => ({
        lastModified: record.updatedAt,
        url: absoluteURL(getContentPath(path, record.slug)),
      })),
    ]),
    ...staticPages.map((path) => ({ url: absoluteURL(path) })),
  ]
}
