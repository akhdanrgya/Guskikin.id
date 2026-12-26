import { cache } from 'react'

import config from '@payload-config'
import { getPayload, type Where } from 'payload'

import { decodeSlug } from '@/lib/slug'
import type { CommunityPost, Media } from '@/payload-types'

export const COMMUNITY_PAGE_SIZE = 9

export type CommunityType = CommunityPost['type']

export type CommunityFilters = {
  query: string
  type: CommunityType | null
}

export type CommunityArchive = {
  error: boolean
  page: number
  records: CommunityPost[]
  totalDocs: number
  totalPages: number
  types: CommunityType[]
}

export const communityTypeLabels: Record<CommunityType, string> = {
  alumni: 'Alumni Tebuireng',
  jamaah: 'Jamaah',
  sosial: 'Kegiatan Sosial',
  organisasi: 'Organisasi',
  program: 'Program Komunitas',
}

export const communityTypes = Object.keys(communityTypeLabels) as CommunityType[]

const isMedia = (value: CommunityPost['image']): value is Media =>
  Boolean(value && typeof value === 'object')

export const getCommunityImage = (
  image: CommunityPost['image'],
  size: 'card' | 'feature' = 'card',
) => {
  if (!isMedia(image)) return null
  const src = image.sizes?.[size]?.url || image.url
  return src ? { alt: image.alt, caption: image.caption, src } : null
}

export const getCommunityArchive = async ({
  page = 1,
  query,
  type,
}: CommunityFilters & { page?: number }): Promise<CommunityArchive> => {
  try {
    const payload = await getPayload({ config })
    const filters: Where[] = []
    if (query) filters.push({ title: { contains: query } })
    if (type) filters.push({ type: { equals: type } })

    const [facets, result] = await Promise.all([
      payload.find({
        collection: 'community-posts',
        depth: 0,
        overrideAccess: false,
        pagination: false,
        select: { type: true },
      }),
      payload.find({
        collection: 'community-posts',
        depth: 1,
        limit: COMMUNITY_PAGE_SIZE,
        overrideAccess: false,
        page,
        sort: '-createdAt',
        where: { and: filters },
      }),
    ])
    const usedTypes = new Set(facets.docs.map((record) => record.type))

    return {
      error: false,
      page: result.page ?? page,
      records: result.docs,
      totalDocs: result.totalDocs,
      totalPages: result.totalPages,
      types: communityTypes.filter((value) => usedTypes.has(value)),
    }
  } catch (error) {
    console.error('Unable to load community archive', error)
    return { error: true, page: 1, records: [], totalDocs: 0, totalPages: 0, types: [] }
  }
}

/** Database errors are thrown on purpose, so an outage is not reported as a missing page. */
export const getCommunityPostBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'community-posts',
    depth: 1,
    limit: 1,
    overrideAccess: false,
    pagination: false,
    where: { slug: { equals: decodeSlug(slug) } },
  })
  return result.docs[0] ?? null
})

export const getRelatedCommunityPosts = async (record: CommunityPost, limit = 3) => {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'community-posts',
      depth: 1,
      limit,
      overrideAccess: false,
      pagination: false,
      sort: '-createdAt',
      where: { and: [{ id: { not_equals: record.id } }, { type: { equals: record.type } }] },
    })
    return result.docs
  } catch (error) {
    console.error(`Unable to load related community posts for ${record.slug}`, error)
    return []
  }
}
