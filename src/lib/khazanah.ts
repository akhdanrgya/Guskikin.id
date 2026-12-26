import { cache } from 'react'

import config from '@payload-config'
import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'
import { getPayload, type Where } from 'payload'

import type { Category, Khazanah } from '@/payload-types'

export const KHAZANAH_PAGE_SIZE = 8

export type KhazanahType = Khazanah['type']
export type KhazanahSort = 'terbaru' | 'terlama' | 'judul'

export type KhazanahFilters = {
  query: string
  sort: KhazanahSort
  topicSlug: string
  type: KhazanahType | null
  year: number | null
}

export type KhazanahArchive = {
  error: boolean
  page: number
  records: Khazanah[]
  topics: Category[]
  totalAvailable: number
  totalDocs: number
  totalPages: number
  typeCounts: Partial<Record<KhazanahType, number>>
  years: number[]
}

export const khazanahTypeLabels: Record<KhazanahType, string> = {
  dawuh: 'Dawuh',
  transkrip: 'Transkrip Pengajian',
  khotbah: 'Naskah Khotbah',
  esai: 'Esai',
  kajian: 'Kajian',
  dokumen: 'Dokumen',
  sanad: 'Sanad Keilmuan',
}

export const khazanahTypes = Object.keys(khazanahTypeLabels) as KhazanahType[]

export const isKhazanahTopic = (value: Khazanah['topic']): value is Category =>
  Boolean(value && typeof value === 'object' && 'title' in value)

export const getKhazanahExcerpt = (content: Khazanah['content'], maxLength = 180) => {
  if (!content) return null

  const text = convertLexicalToPlaintext({ data: content }).replace(/\s+/g, ' ').trim()
  if (text.length <= maxLength) return text || null

  const shortened = text.slice(0, maxLength)
  return `${shortened.slice(0, shortened.lastIndexOf(' ')) || shortened}…`
}

const sortFields: Record<KhazanahSort, string> = {
  // Not `-year`: Postgres would list every undated record first.
  terbaru: '-createdAt',
  terlama: 'year',
  judul: 'title',
}

export const getKhazanahArchive = async ({
  page = 1,
  query,
  sort,
  topicSlug,
  type,
  year,
}: KhazanahFilters & { page?: number }): Promise<KhazanahArchive> => {
  try {
    const payload = await getPayload({ config })
    const { docs: facets } = await payload.find({
      collection: 'khazanah',
      depth: 1,
      overrideAccess: false,
      pagination: false,
      select: { topic: true, type: true, year: true },
    })

    const topics = new Map<number, Category>()
    const years = new Set<number>()
    const typeCounts: KhazanahArchive['typeCounts'] = {}
    for (const facet of facets) {
      if (isKhazanahTopic(facet.topic)) topics.set(facet.topic.id, facet.topic)
      if (facet.year != null) years.add(facet.year)
      typeCounts[facet.type] = (typeCounts[facet.type] ?? 0) + 1
    }

    const sortedTopics = [...topics.values()].sort((a, b) => a.title.localeCompare(b.title, 'id'))
    const selectedTopic = sortedTopics.find((topic) => topic.slug === topicSlug)
    const filters: Where[] = []
    if (query) filters.push({ or: [{ title: { contains: query } }, { source: { contains: query } }] })
    if (type) filters.push({ type: { equals: type } })
    if (year != null) filters.push({ year: { equals: year } })
    if (selectedTopic) filters.push({ topic: { equals: selectedTopic.id } })

    const result = await payload.find({
      collection: 'khazanah',
      depth: 1,
      limit: KHAZANAH_PAGE_SIZE,
      overrideAccess: false,
      page,
      sort: [sortFields[sort], '-id'],
      where: { and: filters },
    })

    return {
      error: false,
      page: result.page ?? page,
      records: result.docs,
      topics: sortedTopics,
      totalAvailable: facets.length,
      totalDocs: result.totalDocs,
      totalPages: result.totalPages,
      typeCounts,
      years: [...years].sort((a, b) => b - a),
    }
  } catch (error) {
    console.error('Unable to load khazanah archive', error)
    return {
      error: true,
      page: 1,
      records: [],
      topics: [],
      totalAvailable: 0,
      totalDocs: 0,
      totalPages: 0,
      typeCounts: {},
      years: [],
    }
  }
}

/**
 * Database errors are thrown on purpose: returning null would turn an outage
 * into a 404 and tell search engines the document is gone.
 */
export const getKhazanahBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'khazanah',
    depth: 1,
    limit: 1,
    overrideAccess: false,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  return result.docs[0] ?? null
})

export const getRelatedKhazanah = async (record: Khazanah, limit = 3) => {
  try {
    const payload = await getPayload({ config })
    const topicID = isKhazanahTopic(record.topic) ? record.topic.id : record.topic
    const matches: Where[] = [{ type: { equals: record.type } }]
    if (topicID) matches.push({ topic: { equals: topicID } })

    const result = await payload.find({
      collection: 'khazanah',
      depth: 1,
      limit,
      overrideAccess: false,
      pagination: false,
      sort: '-createdAt',
      where: { and: [{ id: { not_equals: record.id } }, { or: matches }] },
    })
    return result.docs
  } catch (error) {
    console.error(`Unable to load related khazanah for ${record.slug}`, error)
    return []
  }
}
