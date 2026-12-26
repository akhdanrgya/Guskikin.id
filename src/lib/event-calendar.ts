import config from '@payload-config'
import { getPayload } from 'payload'

import { getEventStatus } from '@/lib/event-status'
import type { Event } from '@/payload-types'

const DAY = 24 * 60 * 60 * 1000
const JAKARTA_OFFSET = 7 * 60 * 60 * 1000
const MONTH_PATTERN = /^(20\d{2})-(0[1-9]|1[0-2])$/

export type CalendarDay = { date: string; day: number; events: Event[]; isToday: boolean }

export type EventCalendar = {
  /** Weeks start on Sunday; null pads the days before and after the month. */
  days: (CalendarDay | null)[]
  error: boolean
  recurring: Event[]
}

/** Calendar date in WIB as YYYY-MM-DD, which also sorts chronologically. */
export const toJakartaDate = (value: Date | number | string) =>
  new Date(new Date(value).getTime() + JAKARTA_OFFSET).toISOString().slice(0, 10)

export const parseMonth = (value?: string) =>
  value && MONTH_PATTERN.test(value) ? value : toJakartaDate(Date.now()).slice(0, 7)

/** Neighbouring month, or null outside the supported range. */
export const shiftMonth = (month: string, offset: number) => {
  const [year, number] = month.split('-').map(Number)
  const shifted = new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7)
  return MONTH_PATTERN.test(shifted) ? shifted : null
}

export const formatMonth = (month: string) =>
  new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: 'UTC', year: 'numeric' }).format(
    new Date(`${month}-01T00:00:00Z`),
  )

/** An event that ends the next morning belongs to one day; only longer ones cover every date. */
const getEventDates = ({ endDate, startDate }: Event) => {
  const start = Date.parse(startDate)
  const end = endDate ? Date.parse(endDate) : start
  return { first: toJakartaDate(start), last: toJakartaDate(end - start < DAY ? start : end) }
}

export const getEventCalendar = async (month: string): Promise<EventCalendar> => {
  const [year, number] = month.split('-').map(Number)
  const dayCount = new Date(Date.UTC(year, number, 0)).getUTCDate()
  const monthStart = Date.UTC(year, number - 1, 1) - JAKARTA_OFFSET
  const monthEnd = monthStart + dayCount * DAY
  let docs: Event[] = []
  let error = false

  try {
    const payload = await getPayload({ config })
    docs = (
      await payload.find({
        collection: 'events',
        depth: 0,
        limit: 0,
        overrideAccess: false,
        pagination: false,
        sort: 'startDate',
        where: {
          and: [
            { startDate: { less_than: new Date(monthEnd).toISOString() } },
            {
              or: [
                { startDate: { greater_than_equal: new Date(monthStart).toISOString() } },
                { endDate: { greater_than_equal: new Date(monthStart).toISOString() } },
                { scheduleLabel: { exists: true } },
              ],
            },
          ],
        },
      })
    ).docs
  } catch (cause) {
    console.error('Unable to load event calendar', cause)
    error = true
  }

  const isRecurring = (event: Event) => Boolean(event.scheduleLabel?.trim())
  const dated = docs.filter((event) => !isRecurring(event)).map((event) => ({ event, ...getEventDates(event) }))
  const today = toJakartaDate(Date.now())
  const days: EventCalendar['days'] = Array.from({ length: dayCount }, (_, index) => {
    const date = `${month}-${String(index + 1).padStart(2, '0')}`
    return {
      date,
      day: index + 1,
      events: dated.filter(({ first, last }) => first <= date && date <= last).map(({ event }) => event),
      isToday: date === today,
    }
  })
  const leading = new Date(Date.UTC(year, number - 1, 1)).getUTCDay()
  const trailing = (7 - ((leading + dayCount) % 7)) % 7

  return {
    days: [...Array<null>(leading).fill(null), ...days, ...Array<null>(trailing).fill(null)],
    error,
    recurring: docs.filter((event) => isRecurring(event) && getEventStatus(event) !== 'completed'),
  }
}
