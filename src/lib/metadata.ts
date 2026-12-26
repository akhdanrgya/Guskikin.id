import type { Metadata } from 'next'

import { getSiteSettings } from '@/lib/settings'
import { siteName } from '@/lib/site'

export const RSS_PATH = '/rss.xml'

type PageMetadata = {
  article?: { authors?: string[]; modifiedTime?: string; publishedTime?: string }
  description?: string | null
  image?: string | null
  noIndex?: boolean
  path: string
  /** Complete title that is used as is, for the homepage. */
  absoluteTitle?: string
  title: string
}

type SearchParams = Record<string, string | string[] | undefined>

const FILTER_PARAMS = ['jenis', 'kategori', 'q', 'tahun', 'topik', 'urut', 'wilayah']

const firstValue = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value)?.trim()

export const createPageMetadata = async ({
  absoluteTitle,
  article,
  description,
  image,
  noIndex = false,
  path,
  title,
}: PageMetadata): Promise<Metadata> => {
  const settings = await getSiteSettings()
  const summary = description?.trim() || settings.description
  const images = [image ? { alt: title, url: image } : settings.shareImage]
  // Next.js replaces nested fields instead of merging them, so every page sets the full object.
  const openGraph = {
    description: summary,
    images,
    locale: 'id_ID',
    siteName,
    title,
    url: path,
  }

  return {
    alternates: {
      canonical: path,
      types: { 'application/rss+xml': [{ title: `${siteName}: artikel dan berita`, url: RSS_PATH }] },
    },
    description: summary,
    openGraph: article
      ? { ...openGraph, ...article, type: 'article' }
      : { ...openGraph, type: 'website' },
    robots: noIndex ? { follow: true, index: false } : undefined,
    title: absoluteTitle ?? `${title} | ${siteName}`,
    twitter: { card: 'summary_large_image', description: summary, images, title },
  }
}

/**
 * Plain pagination keeps its own canonical URL. Filtered and sorted views point to the archive
 * itself, and keyword results stay out of search engines.
 */
export const createArchiveMetadata = async (
  page: Pick<PageMetadata, 'description' | 'path' | 'title'>,
  searchParams: Promise<SearchParams>,
): Promise<Metadata> => {
  const params = await searchParams
  const pageNumber = Number.parseInt(firstValue(params.page) || '1', 10)
  const isFiltered = FILTER_PARAMS.some((name) => firstValue(params[name]))

  if (isFiltered || !Number.isSafeInteger(pageNumber) || pageNumber <= 1) {
    return createPageMetadata({ ...page, noIndex: Boolean(firstValue(params.q)) })
  }
  return createPageMetadata({
    ...page,
    path: `${page.path}?page=${pageNumber}`,
    title: `${page.title}, halaman ${pageNumber}`,
  })
}

/** Public address of a content page. Slugs are typed by hand, so they are always encoded. */
export const getContentPath = (section: string, slug: string) =>
  `/${section}/${encodeURIComponent(slug)}`

/**
 * The admin date field stores a fixed hour, so a story published this morning can carry a later
 * time today. The last save is the closest known moment until that hour has passed.
 */
export const getPublicationDate = (record: {
  createdAt: string
  publishedAt?: string | null
  updatedAt: string
}) => {
  if (!record.publishedAt) return record.createdAt
  return Date.parse(record.publishedAt) > Date.now() ? record.updatedAt : record.publishedAt
}
