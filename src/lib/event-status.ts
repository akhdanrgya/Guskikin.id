import type { Event } from '@/payload-types'

/** Status shown to visitors. `routine` is a recurring schedule that has already started. */
export type EventStatus = NonNullable<Event['status']> | 'routine'

type EventSchedule = Pick<Event, 'endDate' | 'scheduleLabel' | 'startDate' | 'status' | 'updatedAt'>

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
// WIB is UTC+7 all year, so calendar days can be computed without a date library.
const JAKARTA_OFFSET = 7 * HOUR

const jakartaDay = (time: number) => Math.floor((time + JAKARTA_OFFSET) / DAY)

export const startOfJakartaDay = (time: number) => jakartaDay(time) * DAY - JAKARTA_OFFSET

const endOfJakartaDay = (time: number) => startOfJakartaDay(time) + DAY

const isRecurring = (event: EventSchedule) => Boolean(event.scheduleLabel?.trim())

/** When the event is over, or null for a recurring schedule without an end date. */
const getEventEnd = (event: EventSchedule) => {
  const start = Date.parse(event.startDate)
  const end = event.endDate ? Date.parse(event.endDate) : NaN
  if (end > start) return end
  return isRecurring(event) ? null : endOfJakartaDay(start)
}

/**
 * Derives the status from the schedule. Editors only override it in two cases:
 * `completed` closes an event early, and `live` marks a running broadcast. A forgotten
 * `live` expires at the end of the event's last day (WIB), or, for a recurring schedule
 * without an end date, at the end of the day it was last saved.
 */
export const getEventStatus = (event: EventSchedule, now = Date.now()): EventStatus => {
  if (event.status === 'completed') return 'completed'

  const start = Date.parse(event.startDate)
  const end = getEventEnd(event)

  if (event.status === 'live' && now < endOfJakartaDay(end ?? Date.parse(event.updatedAt))) {
    return 'live'
  }
  if (end !== null && now >= end) return 'completed'
  if (jakartaDay(now) < jakartaDay(start)) return 'upcoming'
  if (jakartaDay(now) === jakartaDay(start)) return 'today'
  return isRecurring(event) ? 'routine' : 'today'
}

const statusOrder: Record<EventStatus, number> = {
  live: 0,
  today: 1,
  upcoming: 2,
  routine: 3,
  completed: 4,
}

/** Live first, then the nearest dated events, recurring schedules, and finally the latest past events. */
export const sortEventsBySchedule = <T extends EventSchedule>(events: T[], now = Date.now()) =>
  events
    .map((event) => ({ event, start: Date.parse(event.startDate), status: getEventStatus(event, now) }))
    .sort((a, b) => {
      if (a.status !== b.status) return statusOrder[a.status] - statusOrder[b.status]
      return a.status === 'completed' ? b.start - a.start : a.start - b.start
    })
    .map(({ event }) => event)
