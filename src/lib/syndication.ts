import config from '@payload-config'
import { getPayload } from 'payload'

import { getAuthors, isMedia } from '@/lib/articles'
import { getContentPath, getPublicationDate } from '@/lib/metadata'
import { getPageLinks } from '@/lib/pages'
import { getRichTextExcerpt } from '@/lib/rich-text'
import { absoluteURL } from '@/lib/site'
import type { News, Post } from '@/payload-types'

const RSS_LIMIT = 30
// Google News only reads articles from the last two days, up to 1,000 per sitemap.
const NEWS_WINDOW = 2 * 24 * 60 * 60 * 1000
const NEWS_LIMIT = 1000

const published = { _status: { equals: 'published' as const } }

const sections = [
  { collection: 'posts', path: 'artikel' },
  { collection: 'news', path: 'berita' },
  { collection: 'dawuh', path: 'dawuh' },
  { collection: 'khazanah', path: 'khazanah' },
  { collection: 'media-contents', path: 'media' },
  { collection: 'events', path: 'agenda' },
  { collection: 'community-posts', path: 'komunitas' },
] as const

export type FeedItem = {
  authors: string[]
  description: string | null
  image: { size: number; type: string; url: string } | null
  publishedAt: string
  title: string
  url: string
}

export const getSitemapSections = async () => {
  const payload = await getPayload({ config })

  return Promise.all(
    sections.map(async ({ collection, path }) => {
      const { docs } = await payload.find({
        collection,
        depth: 0,
        limit: 0,
        overrideAccess: false,
        pagination: false,
        select: { slug: true, updatedAt: true },
        sort: '-updatedAt',
        where: collection === 'posts' || collection === 'news' ? published : undefined,
      })
      return { path, records: docs.map(({ slug, updatedAt }) => ({ slug, updatedAt })) }
    }),
  )
}

type SlugRecord = { slug: string; updatedAt: string }

const isRecord = <T extends SlugRecord>(value: number | T): value is T => typeof value === 'object'

/** Pages outside the archives. Tags and authors are only listed once something public uses them. */
export const getSitemapExtras = async () => {
  const payload = await getPayload({ config })
  const query = { depth: 1, overrideAccess: false, pagination: false } as const
  const [posts, news, media, scholars, pages] = await Promise.all([
    payload.find({ collection: 'posts', select: { authors: true, tags: true }, ...query }),
    payload.find({ collection: 'news', select: { authors: true, tags: true }, ...query }),
    payload.find({ collection: 'media-contents', select: { tags: true }, ...query }),
    payload.find({ collection: 'scholars', select: { slug: true, updatedAt: true }, ...query }),
    getPageLinks(),
  ])
  const stories = [...posts.docs, ...news.docs]
  const tags = [...stories, ...media.docs].flatMap((record) => record.tags ?? []).filter(isRecord)
  const authors = stories.flatMap((record) => record.authors ?? []).filter(isRecord)
  const toEntries = (section: string, records: SlugRecord[]) =>
    [...new Map(records.map((record) => [record.slug, record])).values()].map(({ slug, updatedAt }) => ({
      path: getContentPath(section, slug),
      updatedAt,
    }))

  return [
    ...toEntries('tag', tags),
    ...toEntries('penulis', authors),
    ...toEntries('khazanah/sanad', scholars.docs),
    ...pages.map(({ slug, updatedAt }) => ({ path: `/${encodeURIComponent(slug)}`, updatedAt })),
  ]
}

export const getRecentNews = async () => {
  const payload = await getPayload({ config })
  const since = new Date(Date.now() - NEWS_WINDOW).toISOString()
  const { docs } = await payload.find({
    collection: 'news',
    depth: 0,
    limit: NEWS_LIMIT,
    overrideAccess: false,
    pagination: false,
    select: { createdAt: true, publishedAt: true, slug: true, title: true, updatedAt: true },
    sort: '-publishedAt',
    where: {
      and: [
        published,
        {
          or: [
            { publishedAt: { greater_than_equal: since } },
            { and: [{ publishedAt: { exists: false } }, { createdAt: { greater_than_equal: since } }] },
          ],
        },
      ],
    },
  })

  return docs.map((record) => ({
    publishedAt: getPublicationDate(record),
    title: record.title,
    url: absoluteURL(getContentPath('berita', record.slug)),
  }))
}

const toFeedItem = (record: News | Post, path: string): FeedItem => {
  const image = isMedia(record.featuredImage) ? record.featuredImage : null

  return {
    authors: getAuthors(record).map((author) => author.name),
    description: record.excerpt?.trim() || getRichTextExcerpt(record.content, 280),
    image: image?.url && image.mimeType
      ? { size: image.filesize ?? 0, type: image.mimeType, url: absoluteURL(image.url) }
      : null,
    publishedAt: getPublicationDate(record),
    title: record.title,
    url: absoluteURL(getContentPath(path, record.slug)),
  }
}

export const getFeedItems = async () => {
  const payload = await getPayload({ config })
  const query = {
    depth: 1,
    limit: RSS_LIMIT,
    overrideAccess: false,
    pagination: false,
    sort: '-publishedAt',
    where: published,
  }
  const [posts, news] = await Promise.all([
    payload.find({ collection: 'posts', ...query }),
    payload.find({ collection: 'news', ...query }),
  ])

  return [
    ...posts.docs.map((post) => toFeedItem(post, 'artikel')),
    ...news.docs.map((record) => toFeedItem(record, 'berita')),
  ]
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, RSS_LIMIT)
}
