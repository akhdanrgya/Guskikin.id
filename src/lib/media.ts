import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import { getContentPath } from '@/lib/metadata'
import { decodeSlug } from '@/lib/slug'
import { getYouTubeId } from '@/lib/youtube'
import type { File as StoredFile, Media, MediaContent, Tag } from '@/payload-types'

export const MEDIA_PAGE_SIZE = 9
export type MediaType = 'all' | MediaContent['type']

export type MediaArchive = {
  audio: MediaContent[]
  error: boolean
  featured: MediaContent | null
  galleries: MediaContent[]
  page: number
  records: MediaContent[]
  tags: Tag[]
  totalDocs: number
  totalPages: number
  typeCounts: Record<MediaContent['type'], number>
  videos: MediaContent[]
}

export const isMediaAsset = (value: MediaContent['thumbnail'] | MediaContent['downloadableFile'] | NonNullable<MediaContent['galleryItems']>[number]['image']): value is Media =>
  Boolean(value && typeof value === 'object' && 'alt' in value)

export const getMediaAssetURL = (value: MediaContent['thumbnail'], size: 'card' | 'feature' = 'card') => {
  if (!isMediaAsset(value)) return null
  return value.sizes?.[size]?.url || value.url || null
}

export const getMediaTypeLabel = (type: MediaContent['type']) => ({
  audio: 'Kalam Audio',
  podcast: 'Podcast',
  'photo-gallery': 'Galeri Foto',
  video: 'Video',
}[type])

export const getMediaPrimaryURL = (record: MediaContent) => {
  const youtubeId = getYouTubeId(record.youtubeId)
  return (
    record.externalUrl ||
    record.videoUrl ||
    (youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : null)
  )
}

const isStoredFile = (value: MediaContent['audioFile']): value is StoredFile =>
  Boolean(value && typeof value === 'object')

/** Recording played by the site's own player. An uploaded file wins over a typed link. */
export const getMediaAudioTrack = (record: MediaContent) => {
  if (record.type !== 'audio' && record.type !== 'podcast') return null
  const src = (isStoredFile(record.audioFile) && record.audioFile.url) || record.audioUrl
  if (!src) return null
  return {
    href: getContentPath('media', record.slug),
    src,
    subtitle: record.speaker || record.series || getMediaTypeLabel(record.type),
    title: record.title,
  }
}

export const getMediaDownload = (record: MediaContent) => {
  const file = isStoredFile(record.downloadableDocument) ? record.downloadableDocument : record.downloadableFile
  return file && typeof file === 'object' && file.url ? { size: file.filesize ?? null, url: file.url } : null
}

export const getMediaTags = (record: MediaContent) =>
  record.tags?.filter((tag): tag is Tag => typeof tag === 'object') ?? []

export const formatMediaDate = (date?: string | null) => {
  if (!date) return null
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta',
  }).format(new Date(date))
}

export const getMediaArchive = async ({
  mediaType = 'all',
  page = 1,
  query,
  sort = 'terbaru',
}: {
  mediaType?: MediaType
  page?: number
  query?: string
  sort?: 'terbaru' | 'terlama'
}): Promise<MediaArchive> => {
  try {
    const payload = await getPayload({ config })
    const types = ['video', 'podcast', 'photo-gallery', 'audio'] as const
    const [tagsResult, ...countResults] = await Promise.all([
      payload.find({ collection: 'tags', limit: 16, overrideAccess: false, pagination: false, sort: 'title' }),
      ...types.map((type) => payload.count({ collection: 'media-contents', overrideAccess: false, where: { type: { equals: type } } })),
    ])
    const typeCounts = Object.fromEntries(types.map((type, index) => [type, countResults[index].totalDocs])) as MediaArchive['typeCounts']
    const filters: Where[] = []
    if (query?.trim()) {
      filters.push({ or: [
        { title: { contains: query.trim() } },
        { description: { contains: query.trim() } },
        { speaker: { contains: query.trim() } },
        { series: { contains: query.trim() } },
      ] })
    }
    if (mediaType !== 'all') filters.push({ type: { equals: mediaType } })

    const normalizedPage = Math.max(1, page)
    const activeFilter = Boolean(query?.trim() || mediaType !== 'all')
    let featured: MediaContent | null = null
    if (normalizedPage === 1 && !activeFilter) {
      let featuredResult = await payload.find({
        collection: 'media-contents', depth: 2, limit: 1, overrideAccess: false,
        pagination: false, sort: '-publishedAt', where: { isFeatured: { equals: true } },
      })
      if (!featuredResult.docs.length) {
        featuredResult = await payload.find({
          collection: 'media-contents', depth: 2, limit: 1, overrideAccess: false,
          pagination: false, sort: '-publishedAt', where: { type: { in: ['video', 'podcast'] } },
        })
      }
      featured = featuredResult.docs[0] ?? null
    }

    const [recordsResult, videosResult, galleriesResult, audioResult] = await Promise.all([
      payload.find({
        collection: 'media-contents', depth: 2, limit: MEDIA_PAGE_SIZE, overrideAccess: false,
        page: normalizedPage, sort: sort === 'terlama' ? 'publishedAt' : '-publishedAt',
        where: filters.length ? { and: filters } : undefined,
      }),
      payload.find({
        collection: 'media-contents', depth: 2, limit: 4, overrideAccess: false,
        pagination: false, sort: '-publishedAt', where: { type: { in: ['video', 'podcast'] } },
      }),
      payload.find({
        collection: 'media-contents', depth: 2, limit: 5, overrideAccess: false,
        pagination: false, sort: '-publishedAt', where: { type: { equals: 'photo-gallery' } },
      }),
      payload.find({
        collection: 'media-contents', depth: 2, limit: 3, overrideAccess: false,
        pagination: false, sort: '-publishedAt', where: { type: { equals: 'audio' } },
      }),
    ])

    return {
      audio: audioResult.docs, error: false, featured, galleries: galleriesResult.docs,
      page: recordsResult.page ?? normalizedPage, records: recordsResult.docs, tags: tagsResult.docs,
      totalDocs: recordsResult.totalDocs, totalPages: recordsResult.totalPages,
      typeCounts, videos: videosResult.docs.filter((record) => record.id !== featured?.id).slice(0, 3),
    }
  } catch (error) {
    console.error('Unable to load media archive', error)
    return {
      audio: [], error: true, featured: null, galleries: [], page: 1, records: [], tags: [],
      totalDocs: 0, totalPages: 0,
      typeCounts: { audio: 0, podcast: 0, 'photo-gallery': 0, video: 0 }, videos: [],
    }
  }
}

/** Database errors are thrown on purpose, so an outage is not reported as a missing page. */
export const getMediaBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'media-contents', depth: 2, limit: 1, overrideAccess: false,
    pagination: false, where: { slug: { equals: decodeSlug(slug) } },
  })
  return result.docs[0] ?? null
})

export const getRelatedMedia = async (record: MediaContent, limit = 3) => {
  try {
    const payload = await getPayload({ config })
    const relatedFilters: Where[] = [{ type: { equals: record.type } }]
    if (record.series) relatedFilters.push({ series: { equals: record.series } })
    const baseFilters: Where[] = [{ id: { not_equals: record.id } }]
    const [matchedResult, latestResult] = await Promise.all([
      payload.find({
        collection: 'media-contents', depth: 2, limit, overrideAccess: false,
        pagination: false, sort: '-publishedAt',
        where: { and: [...baseFilters, { or: relatedFilters }] },
      }),
      payload.find({
        collection: 'media-contents', depth: 2, limit, overrideAccess: false,
        pagination: false, sort: '-publishedAt', where: { and: baseFilters },
      }),
    ])

    return [...matchedResult.docs, ...latestResult.docs]
      .filter((item, index, items) => items.findIndex((candidate) => candidate.id === item.id) === index)
      .slice(0, limit)
  } catch (error) {
    console.error(`Unable to load related media for ${record.slug}`, error)
    return []
  }
}
