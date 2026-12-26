import config from '@payload-config'
import { getPayload, type Payload, type Where } from 'payload'
import { cache } from 'react'

import { getContentItems, type ContentRef } from '@/lib/content-items'
import { decodeSlug } from '@/lib/slug'

export const LISTING_PAGE_SIZE = 12

type ListedCollection = 'media-contents' | 'news' | 'posts'

const findRefs = async (payload: Payload, collection: ListedCollection, where: Where) => {
  const { docs } = await payload.find({
    collection,
    depth: 0,
    overrideAccess: false,
    pagination: false,
    select: { createdAt: true, publishedAt: true },
    where,
  })
  return docs.map(({ createdAt, id, publishedAt }) => ({
    collection,
    date: Date.parse(publishedAt ?? createdAt),
    id,
  }))
}

const getListing = async (queries: { collection: ListedCollection; where: Where }[], page: number) => {
  const payload = await getPayload({ config })
  const refs = (
    await Promise.all(queries.map(({ collection, where }) => findRefs(payload, collection, where)))
  )
    .flat()
    .sort((a, b) => b.date - a.date)
  const totalPages = Math.max(1, Math.ceil(refs.length / LISTING_PAGE_SIZE))
  const currentPage = Math.min(Math.max(1, page), totalPages)
  const start = (currentPage - 1) * LISTING_PAGE_SIZE
  const pageRefs: ContentRef[] = refs
    .slice(start, start + LISTING_PAGE_SIZE)
    .map(({ collection, id }) => ({ collection, id }))

  return {
    items: await getContentItems(payload, pageRefs),
    page: currentPage,
    total: refs.length,
    totalPages,
  }
}

// Database errors are thrown on purpose, so an outage is not reported as a missing page.

export const getTagBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'tags',
    limit: 1,
    overrideAccess: false,
    pagination: false,
    where: { slug: { equals: decodeSlug(slug) } },
  })
  return docs[0] ?? null
})

export const getAuthorBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'authors',
    depth: 1,
    limit: 1,
    overrideAccess: false,
    pagination: false,
    where: { slug: { equals: decodeSlug(slug) } },
  })
  return docs[0] ?? null
})

export const getTagListing = (tagID: number, page: number) => {
  const where: Where = { tags: { in: [tagID] } }
  return getListing(
    [
      { collection: 'posts', where },
      { collection: 'news', where },
      { collection: 'media-contents', where },
    ],
    page,
  )
}

export const getAuthorListing = (authorID: number, page: number) => {
  const where: Where = { authors: { in: [authorID] } }
  return getListing(
    [
      { collection: 'posts', where },
      { collection: 'news', where },
    ],
    page,
  )
}
