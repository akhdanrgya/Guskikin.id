import { CalendarDays, ChevronLeft, ChevronRight, Repeat } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import {
  formatMonth,
  getEventCalendar,
  parseMonth,
  shiftMonth,
  toJakartaDate,
  type CalendarDay,
} from '@/lib/event-calendar'
import { formatEventDate, formatEventDay, formatEventTime } from '@/lib/events'
import { createPageMetadata, getContentPath } from '@/lib/metadata'
import type { Event } from '@/payload-types'

export const dynamic = 'force-dynamic'

type SearchParams = Promise<{ bulan?: string | string[] }>

const weekdays = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

export const generateMetadata = (): Promise<Metadata> => createPageMetadata({
  description: 'Kalender bulanan pengajian, silaturahmi, dan agenda Gus Kikin.',
  path: '/agenda/kalender',
  title: 'Kalender Agenda',
})

const MonthLink = ({ children, label, month }: { children: React.ReactNode; label: string; month: string | null }) =>
  month ? (
    <Link
      aria-label={label}
      className="grid size-11 place-items-center rounded-xl border border-border bg-white text-primary hover:border-primary/30"
      href={`/agenda/kalender?bulan=${month}`}
    >
      {children}
    </Link>
  ) : null

const startsOn = (event: Event, day: CalendarDay) => toJakartaDate(event.startDate) === day.date

const DayEvent = ({ day, event }: { day: CalendarDay; event: Event }) => (
  <Link
    className="block rounded-md border-l-[3px] border-primary bg-surface-container-low px-2 py-1.5 transition-colors hover:bg-surface-container"
    href={getContentPath('agenda', event.slug)}
  >
    <span className="block font-caption text-caption font-semibold text-secondary">
      {startsOn(event, day) ? formatEventTime(event.startDate) : 'Lanjutan'}
    </span>
    <span className="line-clamp-3 font-label-sm text-label-sm font-bold leading-snug text-primary">{event.title}</span>
  </Link>
)

export default async function EventCalendarPage({ searchParams }: { searchParams: SearchParams }) {
  const { bulan } = await searchParams
  const month = parseMonth(Array.isArray(bulan) ? bulan[0] : bulan)
  const { days, error, recurring } = await getEventCalendar(month)
  const weeks = Array.from({ length: days.length / 7 }, (_, index) => days.slice(index * 7, index * 7 + 7))
  const busyDays = days.filter((day): day is CalendarDay => Boolean(day?.events.length))
  const currentMonth = parseMonth()

  return (
    <div className="bg-cream-bg">
      <div className="mx-auto max-w-container-max px-gutter-mobile py-8 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-12">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label-sm text-label-sm text-text-body">
          <Link className="hover:text-primary" href="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <Link className="hover:text-primary" href="/agenda">Agenda</Link>
          <span aria-hidden="true">/</span>
          <span className="font-bold text-primary">Kalender</span>
        </nav>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="font-editorial text-headline-xl-mobile font-bold leading-tight text-primary lg:text-headline-xl">
              Kalender Agenda
            </h1>
            <p className="mt-2 font-body-md text-body-md text-text-body">Semua waktu dalam WIB.</p>
          </div>
          <nav aria-label="Pilih bulan" className="flex items-center gap-2">
            <MonthLink label="Bulan sebelumnya" month={shiftMonth(month, -1)}>
              <ChevronLeft aria-hidden="true" className="size-5" />
            </MonthLink>
            <h2 aria-live="polite" className="min-w-44 text-center font-editorial text-headline-sm font-bold text-primary">
              {formatMonth(month)}
            </h2>
            <MonthLink label="Bulan berikutnya" month={shiftMonth(month, 1)}>
              <ChevronRight aria-hidden="true" className="size-5" />
            </MonthLink>
          </nav>
        </div>
        {month !== currentMonth ? (
          <Link
            className="mt-3 inline-block font-label-sm text-label-sm font-bold text-primary underline-offset-4 hover:underline"
            href="/agenda/kalender"
          >
            Kembali ke bulan ini
          </Link>
        ) : null}

        {error ? (
          <p className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
            Agenda belum dapat dimuat. Silakan coba lagi beberapa saat lagi.
          </p>
        ) : (
          <>
            <table className="mt-8 hidden w-full table-fixed border-separate border-spacing-0 overflow-hidden rounded-2xl border border-border bg-white lg:table">
              <caption className="sr-only">Agenda {formatMonth(month)}</caption>
              <thead>
                <tr>
                  {weekdays.map((weekday) => (
                    <th
                      className="border-b border-border bg-surface-container-low px-3 py-3 text-left font-label-sm text-label-sm font-bold text-primary"
                      key={weekday}
                      scope="col"
                    >
                      {weekday}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, weekIndex) => (
                  <tr key={weekIndex}>
                    {week.map((day, dayIndex) => (
                      <td
                        className={`h-28 border-b border-r border-border p-2 align-top last:border-r-0 ${day ? '' : 'bg-surface-muted'}`}
                        key={dayIndex}
                      >
                        {day ? (
                          <>
                            <time
                              aria-current={day.isToday ? 'date' : undefined}
                              className={`grid size-8 place-items-center rounded-full font-label-sm text-label-sm font-bold ${day.isToday ? 'bg-primary text-white' : 'text-on-surface'}`}
                              dateTime={day.date}
                            >
                              {day.day}
                            </time>
                            <div className="mt-1 space-y-1">
                              {day.events.map((event) => <DayEvent day={day} event={event} key={event.id} />)}
                            </div>
                          </>
                        ) : null}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Seven columns do not fit a phone, so small screens list only the days with events. */}
            <ol className="mt-8 space-y-6 lg:hidden">
              {busyDays.map((day) => (
                <li key={day.date}>
                  <h3 className="font-label-md text-label-md font-bold text-on-surface">
                    {formatEventDay(day.date)}, {formatEventDate(day.date)}
                    {day.isToday ? <span className="ml-2 text-secondary">Hari ini</span> : null}
                  </h3>
                  <div className="mt-2 space-y-2">
                    {day.events.map((event) => <DayEvent day={day} event={event} key={event.id} />)}
                  </div>
                </li>
              ))}
            </ol>
            {!busyDays.length ? (
              <p className="mt-6 flex items-center gap-3 rounded-2xl border border-dashed border-primary/25 bg-white p-6 font-body-md text-body-md text-text-body">
                <CalendarDays aria-hidden="true" className="size-6 shrink-0 text-primary/45" />
                Belum ada agenda bertanggal di {formatMonth(month)}.
              </p>
            ) : null}
          </>
        )}

        {recurring.length ? (
          <section aria-labelledby="recurring-title" className="mt-10">
            <h2 className="font-editorial text-headline-md font-bold text-primary" id="recurring-title">
              Jadwal rutin
            </h2>
            <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recurring.map((event) => (
                <li className="rounded-2xl border border-border bg-white p-5" key={event.id}>
                  <p className="flex items-center gap-2 font-label-sm text-label-sm font-bold text-secondary">
                    <Repeat aria-hidden="true" className="size-4" /> {event.scheduleLabel}
                  </p>
                  <h3 className="mt-2 font-editorial text-headline-sm font-bold text-primary">
                    <Link className="hover:text-emerald-deep" href={getContentPath('agenda', event.slug)}>{event.title}</Link>
                  </h3>
                  {event.venue || event.city ? (
                    <p className="mt-1 font-body-sm text-body-sm text-text-body">
                      {[event.venue, event.city].filter(Boolean).join(', ')}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <Link className="mt-10 inline-block font-label-sm text-label-sm font-bold text-primary underline-offset-4 hover:underline" href="/agenda">
          Lihat sebagai daftar
        </Link>
      </div>
    </div>
  )
}
