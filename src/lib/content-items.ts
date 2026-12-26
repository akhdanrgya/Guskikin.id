import type { Payload } from 'payload'

import { communityTypeLabels, getCommunityImage } from '@/lib/community'
import { getMediaURL } from '@/lib/articles'
import { getDawuhImageURL } from '@/lib/dawuh'
import { getEventImageURL } from '@/lib/events'
import { khazanahTypeLabels } from '@/lib/khazanah'
import { getMediaAssetURL } from '@/lib/media'
import { getContentPath } from '@/lib/metadata'
import { getRichTextExcerpt } from '@/lib/rich-text'

export const contentTypes = {
  posts: { label: 'Artikel', slug: 'artikel' },
  news: { label: 'Berita', slug: 'berita' },
  dawuh: { label: 'Dawuh', slug: 'dawuh' },
  khazanah: { label: 'Khazanah', slug: 'khazanah' },
  events: { label: 'Agenda', slug: 'agenda' },
  'media-contents': { label: 'Media', slug: 'media' },
  'community-posts': { label: 'Komunitas', slug: 'komunitas' },
} as const

export type ContentCollection = keyof typeof contentTypes

export type ContentRef = { collection: ContentCollection; id: number }

export type ContentItem = ContentRef & {
  date: string | null
  /** Plain text of the body, for search excerpts. */
  body: string | null
  excerpt: string | null
  href: string
  imageURL: string | null
  title: string
}

const BODY_LENGTH = 200_000

type ItemDetails = Pick<ContentItem, 'body' | 'date' | 'excerpt' | 'imageURL' | 'title'> & { slug: string }

const joinText = (...values: (string | null | undefined)[]) => values.filter(Boolean).join(' · ') || null

/** One query per collection. Every query applies the public access rules. */
const loaders: {
  [Name in ContentCollection]: (payload: Payload, ids: number[]) => Promise<Map<number, ItemDetails>>
} = {
  posts: async (payload, ids) => {
    const { docs } = await payload.find({ collection: 'posts', ...queryFor(ids) })
    return new Map(docs.map((doc) => [doc.id, {
      body: getRichTextExcerpt(doc.content, BODY_LENGTH),
      date: doc.publishedAt ?? doc.createdAt,
      excerpt: doc.excerpt ?? null,
      imageURL: getMediaURL(doc.featuredImage),
      slug: doc.slug,
      title: doc.title,
    }]))
  },
  news: async (payload, ids) => {
    const { docs } = await payload.find({ collection: 'news', ...queryFor(ids) })
    return new Map(docs.map((doc) => [doc.id, {
      body: getRichTextExcerpt(doc.content, BODY_LENGTH),
      date: doc.publishedAt ?? doc.createdAt,
      excerpt: doc.excerpt ?? null,
      imageURL: getMediaURL(doc.featuredImage),
      slug: doc.slug,
      title: doc.title,
    }]))
  },
  dawuh: async (payload, ids) => {
    const { docs } = await payload.find({ collection: 'dawuh', ...queryFor(ids) })
    return new Map(docs.map((doc) => [doc.id, {
      body: null,
      date: doc.date ?? null,
      excerpt: joinText(doc.context, doc.source),
      imageURL: getDawuhImageURL(doc.portrait),
      slug: doc.slug,
      title: doc.quote,
    }]))
  },
  khazanah: async (payload, ids) => {
    const { docs } = await payload.find({ collection: 'khazanah', ...queryFor(ids) })
    return new Map(docs.map((doc) => [doc.id, {
      body: getRichTextExcerpt(doc.content, BODY_LENGTH),
      date: null,
      excerpt: joinText(khazanahTypeLabels[doc.type], doc.source),
      imageURL: null,
      slug: doc.slug,
      title: doc.title,
    }]))
  },
  events: async (payload, ids) => {
    const { docs } = await payload.find({ collection: 'events', ...queryFor(ids) })
    return new Map(docs.map((doc) => [doc.id, {
      body: null,
      date: doc.startDate,
      excerpt: joinText(doc.description, doc.venue, doc.city, doc.organizer),
      imageURL: getEventImageURL(doc.poster),
      slug: doc.slug,
      title: doc.title,
    }]))
  },
  'media-contents': async (payload, ids) => {
    const { docs } = await payload.find({ collection: 'media-contents', ...queryFor(ids) })
    return new Map(docs.map((doc) => [doc.id, {
      body: getRichTextExcerpt(doc.transcript, BODY_LENGTH),
      date: doc.publishedAt ?? doc.createdAt,
      excerpt: joinText(doc.description, doc.speaker, doc.host, doc.series),
      imageURL: getMediaAssetURL(doc.thumbnail),
      slug: doc.slug,
      title: doc.title,
    }]))
  },
  'community-posts': async (payload, ids) => {
    const { docs } = await payload.find({ collection: 'community-posts', ...queryFor(ids) })
    return new Map(docs.map((doc) => [doc.id, {
      body: getRichTextExcerpt(doc.content, BODY_LENGTH),
      date: doc.createdAt,
      excerpt: communityTypeLabels[doc.type],
      imageURL: getCommunityImage(doc.image)?.src ?? null,
      slug: doc.slug,
      title: doc.title,
    }]))
  },
}

function queryFor(ids: number[]) {
  return { depth: 1, overrideAccess: false, pagination: false, where: { id: { in: ids } } } as const
}

/** Loads mixed content in the given order. Records the public may not read are left out. */
export const getContentItems = async (payload: Payload, refs: ContentRef[]): Promise<ContentItem[]> => {
  const collections = [...new Set(refs.map(({ collection }) => collection))]
  const loaded = new Map(
    await Promise.all(
      collections.map(async (collection) => {
        const ids = refs.filter((ref) => ref.collection === collection).map(({ id }) => id)
        return [collection, await loaders[collection](payload, ids)] as const
      }),
    ),
  )

  return refs.flatMap((ref) => {
    const details = loaded.get(ref.collection)?.get(ref.id)
    if (!details) return []
    const { slug, ...item } = details
    return [{ ...ref, ...item, href: getContentPath(contentTypes[ref.collection].slug, slug) }]
  })
}
