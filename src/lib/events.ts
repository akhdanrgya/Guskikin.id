import config from '@payload-config'
import { getPayload, type Payload, type Where } from 'payload'
import { cache } from 'react'

import {
  getEventStatus,
  sortEventsBySchedule,
  startOfJakartaDay,
  type EventStatus,
} from '@/lib/event-status'
import { decodeSlug } from '@/lib/slug'
import type { Event, Media } from '@/payload-types'

export const EVENT_PAGE_SIZE = 6

export type EventType = 'all' | NonNullable<Event['eventType']>

export type EventRegion = { city: string; count: number; percentage: number }

export type EventArchive = {
  completedEvents: Event[]
  error: boolean
  featured: Event | null
  page: number
  records: Event[]
  regions: EventRegion[]
  typeCounts: Record<Exclude<EventType, 'all'>, number>
  totalAvailable: number
  totalDocs: number
  totalPages: number
}

export const isEventMedia = (value: Event['poster']): value is Media =>
  Boolean(value && typeof value === 'object' && 'alt' in value)

export const getEventImageURL = (poster: Event['poster']) => {
  if (!isEventMedia(poster)) return null
  return poster.sizes?.card?.url || poster.sizes?.feature?.url || poster.url || null
}

export const formatEventDate = (date: string) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))

export const formatEventDay = (date: string) =>
  new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(date))

/** "26 Desember 2026", or "25–27 Desember 2026" for an event that lasts a full day or longer. */
export const formatEventDateRange = ({ endDate, startDate }: Pick<Event, 'endDate' | 'startDate'>) => {
  const start = new Date(startDate)
  const end = endDate ? new Date(endDate) : null
  if (!end || end.getTime() - start.getTime() < 24 * 60 * 60 * 1000) return formatEventDate(startDate)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).formatRange(start, end)
}

/** Full date line: weekday and date, a date range, or the first session of a recurring schedule. */
export const formatEventDateLine = (event: Event) => {
  if (getEventStatus(event) === 'routine') return `Sejak ${formatEventDate(event.startDate)}`
  const dates = formatEventDateRange(event)
  return dates === formatEventDate(event.startDate) ? `${formatEventDay(event.startDate)}, ${dates}` : dates
}

export const formatEventTime = (startDate: string, endDate?: string | null) => {
  const formatter = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  })
  const start = formatter.format(new Date(startDate)).replace('.', ':')
  if (!endDate) return `${start} WIB`
  const end = formatter.format(new Date(endDate)).replace('.', ':')
  return `${start}–${end} WIB`
}

export const getEventStatusLabel = (status: EventStatus) => ({
  completed: 'Selesai',
  live: 'Sedang Live',
  routine: 'Rutin',
  today: 'Hari Ini',
  upcoming: 'Mendatang',
}[status])

export const getEventTypeLabel = (type?: Event['eventType']) => ({
  halaqah: 'Halaqah & Akademik',
  lainnya: 'Agenda Lainnya',
  'pengajian-rutin': 'Pengajian Rutin',
  silaturahmi: 'Silaturahmi Pesantren',
  'tabligh-akbar': 'Tabligh Akbar',
}[type || 'lainnya'])

export const getMapURL = (event: Event) => {
  if (event.mapUrl) return event.mapUrl
  const destination = [event.venue, event.address, event.city].filter(Boolean).join(', ')
  return destination
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`
    : null
}

export const getCalendarURL = (event: Event) => {
  const compact = (date: string) => new Date(date).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const end = event.endDate || new Date(new Date(event.startDate).getTime() + 60 * 60 * 1000).toISOString()
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    dates: `${compact(event.startDate)}/${compact(end)}`,
    details: event.description || '',
    location: [event.venue, event.address, event.city].filter(Boolean).join(', '),
    text: event.title,
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

/** Events that are live, today, upcoming, or recurring, nearest first. */
export const getActiveEvents = async (payload: Payload, limit: number): Promise<Event[]> => {
  const now = Date.now()
  const today = new Date(startOfJakartaDay(now)).toISOString()
  // The query only narrows the candidates; getEventStatus makes the final decision.
  const { docs } = await payload.find({
    collection: 'events',
    depth: 1,
    limit: 0,
    overrideAccess: false,
    pagination: false,
    where: {
      and: [
        { status: { not_equals: 'completed' } },
        {
          or: [
            { startDate: { greater_than_equal: today } },
            { endDate: { greater_than_equal: today } },
            { scheduleLabel: { exists: true } },
          ],
        },
      ],
    },
  })

  return sortEventsBySchedule(
    docs.filter((event) => getEventStatus(event, now) !== 'completed'),
    now,
  ).slice(0, limit)
}

export const getEventArchive = async ({
  city,
  eventType = 'all',
  page = 1,
  query,
}: {
  city?: string
  eventType?: EventType
  page?: number
  query?: string
}): Promise<EventArchive> => {
  try {
    const payload = await getPayload({ config })
    const now = Date.now()
    const { docs: allEvents } = await payload.find({
      collection: 'events',
      depth: 0,
      limit: 0,
      overrideAccess: false,
      pagination: false,
    })

    const typeCounts: EventArchive['typeCounts'] = {
      halaqah: 0, lainnya: 0, 'pengajian-rutin': 0, silaturahmi: 0, 'tabligh-akbar': 0,
    }
    for (const event of allEvents) typeCounts[event.eventType || 'lainnya'] += 1

    const regionCounts = new Map<string, number>()
    for (const event of allEvents) {
      if (!event.city) continue
      regionCounts.set(event.city, (regionCounts.get(event.city) || 0) + 1)
    }
    const regions = Array.from(regionCounts, ([regionCity, count]) => ({
      city: regionCity,
      count,
      percentage: allEvents.length ? Math.round((count / allEvents.length) * 100) : 0,
    })).sort((a, b) => b.count - a.count)

    const filters: Where[] = []
    if (query?.trim()) {
      filters.push({
        or: [
          { title: { contains: query.trim() } },
          { description: { contains: query.trim() } },
          { venue: { contains: query.trim() } },
          { city: { contains: query.trim() } },
        ],
      })
    }
    if (city && regions.some((region) => region.city === city)) filters.push({ city: { equals: city } })
    if (eventType !== 'all') filters.push({ eventType: { equals: eventType } })

    const matchedEvents = filters.length
      ? (await payload.find({
          collection: 'events',
          depth: 0,
          limit: 0,
          overrideAccess: false,
          pagination: false,
          where: { and: filters },
        })).docs
      : allEvents
    const sortedEvents = sortEventsBySchedule(matchedEvents, now)
    const isActive = (event: Event) => getEventStatus(event, now) !== 'completed'

    // The highlight is left out of the list on every page, so that paging never repeats an event.
    const activeEvents = filters.length ? [] : sortedEvents.filter(isActive)
    const highlight = activeEvents.find((event) => event.isFeatured) ?? activeEvents[0]
    const listedEvents = sortedEvents.filter((event) => event.id !== highlight?.id)
    const totalPages = Math.max(1, Math.ceil(listedEvents.length / EVENT_PAGE_SIZE))
    const currentPage = Math.min(Math.max(1, page), totalPages)
    const pageStart = (currentPage - 1) * EVENT_PAGE_SIZE
    const pageEvents = listedEvents.slice(pageStart, pageStart + EVENT_PAGE_SIZE)
    const completedEvents = sortEventsBySchedule(
      allEvents.filter((event) => !isActive(event)),
      now,
    ).slice(0, 3)
    const featured = currentPage === 1 ? highlight : undefined

    // Posters are only populated for the events that are actually shown.
    const visibleIDs = [featured, ...pageEvents, ...completedEvents].flatMap((event) => event ? [event.id] : [])
    const visibleEvents = visibleIDs.length
      ? (await payload.find({
          collection: 'events',
          depth: 1,
          limit: 0,
          overrideAccess: false,
          pagination: false,
          where: { id: { in: visibleIDs } },
        })).docs
      : []
    const eventsByID = new Map(visibleEvents.map((event) => [event.id, event]))
    const populate = (events: Event[]) => events.flatMap((event) => eventsByID.get(event.id) ?? [])

    return {
      completedEvents: populate(completedEvents),
      error: false,
      featured: featured ? eventsByID.get(featured.id) ?? null : null,
      page: currentPage,
      records: populate(pageEvents),
      regions,
      totalAvailable: sortedEvents.length,
      totalDocs: listedEvents.length,
      totalPages,
      typeCounts,
    }
  } catch (error) {
    console.error('Unable to load event archive', error)
    return {
      completedEvents: [], error: true, featured: null, page: 1, records: [], regions: [],
      typeCounts: { halaqah: 0, lainnya: 0, 'pengajian-rutin': 0, silaturahmi: 0, 'tabligh-akbar': 0 },
      totalAvailable: 0, totalDocs: 0, totalPages: 0,
    }
  }
}

/** Database errors are thrown on purpose, so an outage is not reported as a missing page. */
export const getEventBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'events',
    depth: 1,
    limit: 1,
    overrideAccess: false,
    pagination: false,
    where: { slug: { equals: decodeSlug(slug) } },
  })
  return result.docs[0] ?? null
})

export const getRelatedEvents = async (event: Event, limit = 3) => {
  try {
    const payload = await getPayload({ config })
    const relatedFilters: Where[] = [{ eventType: { equals: event.eventType } }]
    if (event.city) relatedFilters.push({ city: { equals: event.city } })
    const baseFilters: Where[] = [{ id: { not_equals: event.id } }]
    const [matchedResult, latestResult] = await Promise.all([
      payload.find({
        collection: 'events', depth: 1, limit, overrideAccess: false,
        pagination: false, sort: '-startDate',
        where: { and: [...baseFilters, { or: relatedFilters }] },
      }),
      payload.find({
        collection: 'events', depth: 1, limit, overrideAccess: false,
        pagination: false, sort: '-startDate', where: { and: baseFilters },
      }),
    ])

    return [...matchedResult.docs, ...latestResult.docs]
      .filter((item, index, items) => items.findIndex((candidate) => candidate.id === item.id) === index)
      .slice(0, limit)
  } catch (error) {
    console.error(`Unable to load related events for ${event.slug}`, error)
    return []
  }
}
