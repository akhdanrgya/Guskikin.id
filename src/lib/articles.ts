import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import { decodeSlug } from '@/lib/slug'
import type { Author, Category, Media, Post, Tag } from '@/payload-types'

export const ARTICLE_PAGE_SIZE = 6

export type ArticleSort = 'terbaru' | 'terlama' | 'judul'

export type ArticleArchive = {
  categories: Category[]
  error: boolean
  featured: Post | null
  page: number
  posts: Post[]
  tags: Tag[]
  totalDocs: number
  totalPages: number
}

const publishedWhere: Where = {
  _status: { equals: 'published' },
}

export const isCategory = (value: Post['category']): value is Category =>
  Boolean(value && typeof value === 'object' && 'title' in value)

export const isTag = (value: NonNullable<Post['tags']>[number]): value is Tag =>
  Boolean(value && typeof value === 'object' && 'title' in value)

export const isAuthor = (value: NonNullable<Post['authors']>[number]): value is Author =>
  Boolean(value && typeof value === 'object' && 'name' in value)

export const isMedia = (value: Post['featuredImage'] | Author['avatar']): value is Media =>
  Boolean(value && typeof value === 'object' && 'alt' in value)

export const getCategory = (post: Post) =>
  isCategory(post.category) ? post.category : null

export const getAuthors = (post: Post) => post.authors?.filter(isAuthor) ?? []

export const getTags = (post: Post) => post.tags?.filter(isTag) ?? []

export const getMediaURL = (
  media: Post['featuredImage'],
  size: 'card' | 'feature' = 'card',
) => {
  if (!isMedia(media)) return null
  return media.sizes?.[size]?.url || media.url || null
}

export const formatArticleDate = (date: string) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))

export const getArticleArchive = async ({
  categorySlug,
  page = 1,
  query,
  sort = 'terbaru',
}: {
  categorySlug?: string
  page?: number
  query?: string
  sort?: ArticleSort
}): Promise<ArticleArchive> => {
  try {
    const payload = await getPayload({ config })
    const [categoriesResult, tagsResult] = await Promise.all([
      payload.find({
        collection: 'categories',
        limit: 100,
        overrideAccess: false,
        pagination: false,
        sort: 'title',
      }),
      payload.find({
        collection: 'tags',
        limit: 12,
        overrideAccess: false,
        pagination: false,
        sort: 'title',
      }),
    ])

    const selectedCategory = categoriesResult.docs.find(
      (category) => category.slug === categorySlug,
    )
    const filters: Where[] = [publishedWhere]

    if (query?.trim()) {
      filters.push({
        or: [
          { title: { contains: query.trim() } },
          { excerpt: { contains: query.trim() } },
        ],
      })
    }

    if (selectedCategory) {
      filters.push({ category: { equals: selectedCategory.id } })
    }

    const hasActiveFilter = Boolean(query?.trim() || selectedCategory || sort !== 'terbaru')
    const normalizedPage = Math.max(1, page)
    let featured: Post | null = null

    // The highlight is left out of every page, not only the first, so later pages do not shift.
    if (!hasActiveFilter) {
      const findLatest = async (where: Where) => {
        const { docs } = await payload.find({
          collection: 'posts',
          depth: 2,
          limit: 1,
          overrideAccess: false,
          pagination: false,
          sort: '-publishedAt',
          where,
        })
        return docs[0] ?? null
      }
      featured =
        (await findLatest({ and: [publishedWhere, { isFeatured: { equals: true } }] })) ??
        (await findLatest(publishedWhere))
      if (featured) filters.push({ id: { not_equals: featured.id } })
    }

    const sortValue =
      sort === 'terlama' ? 'publishedAt' : sort === 'judul' ? 'title' : '-publishedAt'
    const postsResult = await payload.find({
      collection: 'posts',
      depth: 2,
      limit: ARTICLE_PAGE_SIZE,
      overrideAccess: false,
      page: normalizedPage,
      sort: sortValue,
      where: { and: filters },
    })

    return {
      categories: categoriesResult.docs,
      error: false,
      featured: normalizedPage === 1 ? featured : null,
      page: postsResult.page ?? normalizedPage,
      posts: postsResult.docs,
      tags: tagsResult.docs,
      totalDocs: postsResult.totalDocs,
      totalPages: postsResult.totalPages,
    }
  } catch (error) {
    console.error('Unable to load article archive', error)
    return {
      categories: [],
      error: true,
      featured: null,
      page: 1,
      posts: [],
      tags: [],
      totalDocs: 0,
      totalPages: 0,
    }
  }
}

/** Database errors are thrown on purpose, so an outage is not reported as a missing page. */
export const getArticleBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'posts',
    depth: 2,
    limit: 1,
    overrideAccess: false,
    pagination: false,
    where: {
      and: [publishedWhere, { slug: { equals: decodeSlug(slug) } }],
    },
  })

  return result.docs[0] ?? null
})

export const getRelatedArticles = async (post: Post, limit = 3) => {
  try {
    const payload = await getPayload({ config })
    const categoryID = isCategory(post.category) ? post.category.id : post.category
    const tagIDs = post.tags?.map((tag) => isTag(tag) ? tag.id : tag).filter(Boolean) ?? []
    const relatedFilters: Where[] = []

    if (categoryID) relatedFilters.push({ category: { equals: categoryID } })
    if (tagIDs.length) relatedFilters.push({ tags: { in: tagIDs } })

    const baseFilters: Where[] = [publishedWhere, { id: { not_equals: post.id } }]
    const [matchedResult, latestResult] = await Promise.all([
      relatedFilters.length
        ? payload.find({
            collection: 'posts', depth: 2, limit, overrideAccess: false,
            pagination: false, sort: '-publishedAt',
            where: { and: [...baseFilters, { or: relatedFilters }] },
          })
        : Promise.resolve({ docs: [] as Post[] }),
      payload.find({
        collection: 'posts', depth: 2, limit, overrideAccess: false,
        pagination: false, sort: '-publishedAt', where: { and: baseFilters },
      }),
    ])

    return [...matchedResult.docs, ...latestResult.docs]
      .filter((record, index, records) => records.findIndex((item) => item.id === record.id) === index)
      .slice(0, limit)
  } catch (error) {
    console.error(`Unable to load related articles for ${post.slug}`, error)
    return []
  }
}

export const getLatestArticle = async () => {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'posts',
      depth: 0,
      limit: 1,
      overrideAccess: false,
      pagination: false,
      sort: '-publishedAt',
      where: publishedWhere,
    })

    return result.docs[0] ?? null
  } catch (error) {
    console.error('Unable to load latest article', error)
    return null
  }
}
