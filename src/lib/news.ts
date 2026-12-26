import config from '@payload-config'
import { getPayload, type Payload, type Where } from 'payload'
import { cache } from 'react'

import { decodeSlug } from '@/lib/slug'
import type { Author, Category, Media, News, Tag } from '@/payload-types'

export const NEWS_PAGE_SIZE = 9

export type NewsArchive = {
  categories: Category[]
  error: boolean
  featured: News | null
  page: number
  records: News[]
  totalDocs: number
  totalPages: number
}

const publishedWhere: Where = {
  _status: { equals: 'published' },
}

export const isNewsCategory = (value: News['category']): value is Category =>
  Boolean(value && typeof value === 'object' && 'title' in value)

export const isNewsAuthor = (
  value: NonNullable<News['authors']>[number],
): value is Author => Boolean(value && typeof value === 'object' && 'name' in value)

export const isNewsMedia = (value: News['featuredImage']): value is Media =>
  Boolean(value && typeof value === 'object' && 'alt' in value)

export const getNewsCategory = (record: News) =>
  isNewsCategory(record.category) ? record.category : null

export const getNewsAuthors = (record: News) => record.authors?.filter(isNewsAuthor) ?? []

export const getNewsTags = (record: News) =>
  record.tags?.filter((tag): tag is Tag => typeof tag === 'object') ?? []

export const getNewsMediaURL = (
  media: News['featuredImage'],
  size: 'card' | 'feature' = 'card',
) => {
  if (!isNewsMedia(media)) return null
  return media.sizes?.[size]?.url || media.url || null
}

export const formatNewsDate = (date: string) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))

/** Only categories that hold at least one public news record, so no filter leads to an empty list. */
const getNewsCategories = async (payload: Payload) => {
  const { docs } = await payload.find({
    collection: 'news',
    depth: 1,
    overrideAccess: false,
    pagination: false,
    select: { category: true },
    where: publishedWhere,
  })
  const categories = new Map<number, Category>()
  for (const { category } of docs) {
    if (isNewsCategory(category)) categories.set(category.id, category)
  }
  return [...categories.values()].sort((a, b) => a.title.localeCompare(b.title, 'id'))
}

export const getNewsArchive = async ({
  categorySlug,
  page = 1,
  query,
}: {
  categorySlug?: string
  page?: number
  query?: string
}): Promise<NewsArchive> => {
  try {
    const payload = await getPayload({ config })
    const filters: Where[] = [publishedWhere]

    if (query?.trim()) {
      filters.push({
        or: [
          { title: { contains: query.trim() } },
          { excerpt: { contains: query.trim() } },
        ],
      })
    }

    const categories = await getNewsCategories(payload)
    const selectedCategory = categories.find((category) => category.slug === categorySlug)
    if (selectedCategory) filters.push({ category: { equals: selectedCategory.id } })

    const normalizedPage = Math.max(1, page)
    let featured: News | null = null

    // The highlight is left out of every page, not only the first, so later pages do not shift.
    if (!query?.trim() && !selectedCategory) {
      const featuredResult = await payload.find({
        collection: 'news',
        depth: 2,
        limit: 1,
        overrideAccess: false,
        pagination: false,
        sort: '-publishedAt',
        where: { and: [publishedWhere, { isFeatured: { equals: true } }] },
      })
      featured = featuredResult.docs[0] ?? null
      if (featured) filters.push({ id: { not_equals: featured.id } })
    }

    const recordsResult = await payload.find({
      collection: 'news',
      depth: 2,
      limit: NEWS_PAGE_SIZE,
      overrideAccess: false,
      page: normalizedPage,
      sort: '-publishedAt',
      where: { and: filters },
    })

    return {
      categories,
      error: false,
      featured: normalizedPage === 1 ? featured : null,
      page: recordsResult.page ?? normalizedPage,
      records: recordsResult.docs,
      totalDocs: recordsResult.totalDocs,
      totalPages: recordsResult.totalPages,
    }
  } catch (error) {
    console.error('Unable to load news archive', error)
    return {
      categories: [],
      error: true,
      featured: null,
      page: 1,
      records: [],
      totalDocs: 0,
      totalPages: 0,
    }
  }
}

/** Database errors are thrown on purpose, so an outage is not reported as a missing page. */
export const getNewsBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'news',
    depth: 2,
    limit: 1,
    overrideAccess: false,
    pagination: false,
    where: { and: [publishedWhere, { slug: { equals: decodeSlug(slug) } }] },
  })

  return result.docs[0] ?? null
})

export const getRelatedNews = async (record: News, limit = 3) => {
  try {
    const payload = await getPayload({ config })
    const categoryID = isNewsCategory(record.category) ? record.category.id : record.category
    const baseFilters: Where[] = [publishedWhere, { id: { not_equals: record.id } }]
    const [matchedResult, latestResult] = await Promise.all([
      categoryID
        ? payload.find({
            collection: 'news', depth: 2, limit, overrideAccess: false,
            pagination: false, sort: '-publishedAt',
            where: { and: [...baseFilters, { category: { equals: categoryID } }] },
          })
        : Promise.resolve({ docs: [] as News[] }),
      payload.find({
        collection: 'news', depth: 2, limit, overrideAccess: false,
        pagination: false, sort: '-publishedAt', where: { and: baseFilters },
      }),
    ])

    return [...matchedResult.docs, ...latestResult.docs]
      .filter((item, index, items) => items.findIndex((candidate) => candidate.id === item.id) === index)
      .slice(0, limit)
  } catch (error) {
    console.error(`Unable to load related news for ${record.slug}`, error)
    return []
  }
}

export const getLatestNews = async () => {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'news',
      depth: 0,
      limit: 1,
      overrideAccess: false,
      pagination: false,
      sort: '-publishedAt',
      where: publishedWhere,
    })

    return result.docs[0] ?? null
  } catch (error) {
    console.error('Unable to load latest news', error)
    return null
  }
}
