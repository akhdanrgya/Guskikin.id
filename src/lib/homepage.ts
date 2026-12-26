import config from '@payload-config'
import { getPayload } from 'payload'

import { getEventStatus } from '@/lib/event-status'
import { getActiveEvents } from '@/lib/events'
import type {
  CommunityPost,
  Dawuh,
  Event,
  Homepage,
  Khazanah,
  MediaContent,
  News,
  Post,
} from '@/payload-types'

export type HomepageContent = {
  community: CommunityPost[]
  dawuh: Dawuh | null
  events: Event[]
  hero: Post | null
  khazanah: Khazanah[]
  latestStories: News[]
  mediaAudio: MediaContent[]
  mediaFeatured: MediaContent | null
  trendingStories: Post[]
}

const published = {
  _status: {
    equals: 'published' as const,
  },
}

const isPopulated = <T extends { id: number }>(
  value: number | T | null | undefined,
): value is T => Boolean(value && typeof value === 'object' && 'id' in value)

const populatedMany = <T extends { id: number }>(values?: (number | T)[] | null) =>
  values?.filter(isPopulated<T>) ?? []

const loadDocs = async <T>(
  label: string,
  onError: () => void,
  query: () => Promise<{ docs: T[] }>,
): Promise<T[]> => {
  try {
    return (await query()).docs
  } catch (error) {
    console.error(`Unable to load homepage ${label}`, error)
    onError()
    return []
  }
}

const safeHomepageGlobal = async (
  query: () => Promise<Homepage>,
): Promise<Partial<Homepage>> => {
  try {
    return await query()
  } catch (error) {
    console.error('Unable to load homepage selections', error)
    return {}
  }
}

const SECTION_COUNT = 7

export const getHomepageContent = async (): Promise<HomepageContent> => {
  let failures = 0
  const onError = () => {
    failures += 1
  }
  const payload = await getPayload({ config })
  const [homepageData, posts, news, dawuh, events, khazanah, media, community] =
    await Promise.all([
      safeHomepageGlobal(() =>
        payload.findGlobal({
          slug: 'homepage',
          depth: 2,
          overrideAccess: false,
        }),
      ),
      loadDocs<Post>('articles', onError, () =>
        payload.find({
          collection: 'posts',
          depth: 2,
          limit: 10,
          overrideAccess: false,
          pagination: false,
          sort: '-publishedAt',
          where: published,
        }),
      ),
      loadDocs<News>('news', onError, () =>
        payload.find({
          collection: 'news',
          depth: 2,
          limit: 4,
          overrideAccess: false,
          pagination: false,
          sort: '-publishedAt',
          where: published,
        }),
      ),
      loadDocs<Dawuh>('dawuh', onError, () =>
        payload.find({
          collection: 'dawuh',
          depth: 2,
          limit: 1,
          overrideAccess: false,
          pagination: false,
          sort: '-date',
        }),
      ),
      loadDocs<Event>('events', onError, async () => ({ docs: await getActiveEvents(payload, 3) })),
      loadDocs<Khazanah>('khazanah', onError, () =>
        payload.find({
          collection: 'khazanah',
          depth: 1,
          limit: 3,
          overrideAccess: false,
          pagination: false,
          sort: '-createdAt',
        }),
      ),
      loadDocs<MediaContent>('media', onError, () =>
        payload.find({
          collection: 'media-contents',
          depth: 2,
          limit: 10,
          overrideAccess: false,
          pagination: false,
          sort: '-publishedAt',
        }),
      ),
      loadDocs<CommunityPost>('community', onError, () =>
        payload.find({
          collection: 'community-posts',
          depth: 1,
          limit: 4,
          overrideAccess: false,
          pagination: false,
          sort: '-createdAt',
        }),
      ),
    ])

  // One failing section may stay empty, but an outage must not look like a site without content.
  if (failures === SECTION_COUNT) throw new Error('Homepage content is unavailable')

  const selectedHero = isPopulated<Post>(homepageData.heroStory)
    ? homepageData.heroStory
    : null
  const hero = selectedHero?._status === 'published' ? selectedHero : posts[0] ?? null
  const selectedTrending = populatedMany<Post>(homepageData.trendingStories).filter(
    (post) => post._status === 'published',
  )
  const trendingStories = (
    selectedTrending.length
      ? selectedTrending
      : posts.filter((post) => post.id !== hero?.id)
  ).slice(0, 3)
  const selectedNews = populatedMany<News>(homepageData.featuredNews).filter(
    (record) => record._status === 'published',
  )
  const selectedDawuh = populatedMany<Dawuh>(homepageData.featuredDawuh)
  const selectedEvents = populatedMany<Event>(homepageData.featuredEvents).filter(
    (event) => getEventStatus(event) !== 'completed',
  )
  const selectedKhazanah = populatedMany<Khazanah>(homepageData.featuredKhazanah)
  const mediaFeatured =
    media.find((record) => record.isFeatured) ??
    media.find((record) => record.type === 'video' || record.type === 'podcast') ??
    media[0] ??
    null

  return {
    community,
    dawuh: selectedDawuh[0] ?? dawuh[0] ?? null,
    events: (selectedEvents.length ? selectedEvents : events).slice(0, 3),
    hero,
    khazanah: (selectedKhazanah.length ? selectedKhazanah : khazanah).slice(0, 3),
    latestStories: (selectedNews.length ? selectedNews : news).slice(0, 4),
    mediaAudio: media
      .filter(
        (record) =>
          record.id !== mediaFeatured?.id &&
          (record.type === 'audio' || record.type === 'podcast'),
      )
      .slice(0, 3),
    mediaFeatured,
    trendingStories,
  }
}
