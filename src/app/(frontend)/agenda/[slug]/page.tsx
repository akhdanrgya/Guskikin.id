import { ArrowLeft, CalendarDays, Clock3, Map, MapPin, Radio, UsersRound } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { YouTubeEmbed } from '@/components/media/YouTubeEmbed'
import { JsonLd } from '@/components/shared/JsonLd'
import { ShareActions } from '@/components/shared/ShareActions'
import { RelatedContentSection } from '@/components/shared/RelatedContentSection'
import { getEventStatus } from '@/lib/event-status'
import {
  formatEventDate,
  formatEventDateLine,
  formatEventTime,
  getCalendarURL,
  getEventBySlug,
  getEventImageURL,
  getEventStatusLabel,
  getEventTypeLabel,
  getMapURL,
  getRelatedEvents,
  isEventMedia,
} from '@/lib/events'
import { createPageMetadata, getContentPath } from '@/lib/metadata'
import { absoluteURL } from '@/lib/site'
import { createBreadcrumbData } from '@/lib/structured-data'
import { getYouTubeId } from '@/lib/youtube'

export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const event = await getEventBySlug(slug)
  if (!event) return { title: 'Agenda tidak ditemukan | guskikin.id' }

  return createPageMetadata({
    description: event.description,
    image: getEventImageURL(event.poster) || getContentPath('og/agenda', event.slug),
    path: getContentPath('agenda', event.slug),
    title: event.title,
  })
}

const Action = ({ children, href, primary = false }: { children: React.ReactNode; href: string; primary?: boolean }) => (
  <a className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border px-5 font-label-sm text-label-sm font-bold transition-colors ${primary ? 'border-primary bg-primary text-white hover:bg-emerald-deep' : 'border-border bg-white text-on-surface hover:border-primary/30 hover:text-primary'}`} href={href} rel="noreferrer" target="_blank">{children}</a>
)

export default async function AgendaDetailPage({ params }: PageProps) {
  const { slug } = await params
  const event = await getEventBySlug(slug)
  if (!event) notFound()

  const status = getEventStatus(event)
  const isCompleted = status === 'completed'
  const mapURL = getMapURL(event)
  const imageURL = getEventImageURL(event.poster)
  const youtubeId = getYouTubeId(event.youtubeVideoId) ?? getYouTubeId(event.livestreamUrl)
  const media = isEventMedia(event.poster) ? event.poster : null
  const relatedEvents = await getRelatedEvents(event)
  const location = [event.venue, event.address, event.city].filter(Boolean).join(', ')
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    description: event.description || undefined,
    endDate: event.endDate || undefined,
    eventStatus: 'https://schema.org/EventScheduled',
    image: imageURL ? absoluteURL(imageURL) : undefined,
    location: location ? { '@type': 'Place', address: event.address || event.city, name: event.venue || event.city } : undefined,
    name: event.title,
    organizer: event.organizer ? { '@type': 'Organization', name: event.organizer } : undefined,
    startDate: event.startDate,
    url: absoluteURL(getContentPath('agenda', event.slug)),
  }

  return (
    <article className="bg-cream-bg">
      <JsonLd data={structuredData} />
      <JsonLd
        data={createBreadcrumbData([
          { name: 'Agenda', path: '/agenda' },
          { name: event.title, path: getContentPath('agenda', event.slug) },
        ])}
      />
      <header className="border-b border-border bg-white"><div className="mx-auto max-w-5xl px-gutter-mobile py-10 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-14"><nav className="flex flex-wrap items-center gap-2 font-label-sm text-label-sm text-text-body" aria-label="Breadcrumb"><Link className="hover:text-primary" href="/">Beranda</Link><span aria-hidden="true">/</span><Link className="hover:text-primary" href="/agenda">Safari Dakwah</Link><span aria-hidden="true">/</span><span className="font-bold text-primary">{getEventTypeLabel(event.eventType)}</span></nav></div></header>

      <div className="mx-auto max-w-5xl px-gutter-mobile py-10 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-14">
        <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-[0_18px_50px_rgba(15,81,50,0.07)]">
          {imageURL ? <div className="relative aspect-[16/7] overflow-hidden bg-surface-container-low"><Image alt={media?.alt || 'Poster agenda safari dakwah'} className="object-cover" fill priority sizes="(max-width: 1024px) 100vw, 960px" src={imageURL} /></div> : null}
          <div className="border-l-[6px] border-primary p-7 sm:p-10 lg:p-12">
            <div className="flex flex-wrap gap-2"><span className="rounded-full bg-[#fff0df] px-3 py-1 font-label-sm text-label-sm font-bold text-[#9a5000]">{getEventTypeLabel(event.eventType)}</span><span className="rounded-full bg-surface-container-low px-3 py-1 font-label-sm text-label-sm font-bold text-primary">{getEventStatusLabel(status)}</span>{event.city ? <span className="rounded-full bg-surface-muted px-3 py-1 font-label-sm text-label-sm font-bold text-text-body">{event.city}</span> : null}</div>
            <h1 className="mt-6 max-w-4xl font-editorial text-headline-xl-mobile font-bold leading-[1.08] tracking-tight text-primary sm:text-headline-xl">{event.title}</h1>
            {event.description ? <p className="mt-5 max-w-3xl font-body-lg text-body-lg leading-8 text-text-body">{event.description}</p> : null}

            <dl className="mt-8 grid gap-4 rounded-2xl border border-border bg-surface-muted p-5 sm:grid-cols-2 lg:grid-cols-3">
              <div><dt className="flex items-center gap-2 font-label-sm text-label-sm font-bold text-secondary"><CalendarDays aria-hidden="true" className="size-4" /> Tanggal</dt><dd className="mt-2 font-body-sm text-body-sm font-semibold text-on-surface">{formatEventDateLine(event)}</dd></div>
              <div><dt className="flex items-center gap-2 font-label-sm text-label-sm font-bold text-secondary"><Clock3 aria-hidden="true" className="size-4" /> Waktu</dt><dd className="mt-2 font-body-sm text-body-sm font-semibold text-on-surface">{event.scheduleLabel || formatEventTime(event.startDate, event.endDate)}</dd></div>
              <div><dt className="flex items-center gap-2 font-label-sm text-label-sm font-bold text-secondary"><MapPin aria-hidden="true" className="size-4" /> Lokasi</dt><dd className="mt-2 font-body-sm text-body-sm font-semibold text-on-surface">{event.venue || 'Lokasi menyusul'}{event.city ? <><br /><span className="font-normal text-text-body">{event.city}</span></> : null}</dd></div>
              {event.organizer ? <div><dt className="flex items-center gap-2 font-label-sm text-label-sm font-bold text-secondary"><UsersRound aria-hidden="true" className="size-4" /> Penyelenggara</dt><dd className="mt-2 font-body-sm text-body-sm font-semibold text-on-surface">{event.organizer}</dd></div> : null}
              {event.audience ? <div><dt className="flex items-center gap-2 font-label-sm text-label-sm font-bold text-secondary"><UsersRound aria-hidden="true" className="size-4" /> Peserta</dt><dd className="mt-2 font-body-sm text-body-sm font-semibold text-on-surface">{event.audience}</dd></div> : null}
              {event.address ? <div><dt className="flex items-center gap-2 font-label-sm text-label-sm font-bold text-secondary"><Map aria-hidden="true" className="size-4" /> Alamat</dt><dd className="mt-2 font-body-sm text-body-sm font-semibold text-on-surface">{event.address}</dd></div> : null}
            </dl>

            <div className="mt-7 flex flex-wrap gap-3">{!isCompleted && status !== 'routine' ? <Action href={getCalendarURL(event)} primary><CalendarDays aria-hidden="true" className="size-4" /> Simpan ke kalender</Action> : null}{mapURL ? <Action href={mapURL}><Map aria-hidden="true" className="size-4 text-secondary" /> Buka Google Maps</Action> : null}{event.registrationUrl && !isCompleted ? <Action href={event.registrationUrl}><UsersRound aria-hidden="true" className="size-4" /> Daftar acara</Action> : null}{event.livestreamUrl ? <Action href={event.livestreamUrl} primary><Radio aria-hidden="true" className="size-4" /> {isCompleted ? 'Tonton rekaman' : 'Tonton siaran'}</Action> : null}</div>
          </div>
        </section>

        {youtubeId ? (
          <section aria-labelledby="broadcast-title" className="mt-6 overflow-hidden rounded-2xl border border-border bg-white">
            <h2 className="p-5 font-editorial text-headline-sm font-bold text-primary" id="broadcast-title">
              {isCompleted ? 'Rekaman acara' : 'Siaran acara'}
            </h2>
            <YouTubeEmbed id={youtubeId} title={event.title} />
          </section>
        ) : null}

        <div className="mt-6">
          <ShareActions excerpt={event.description} path={`/agenda/${event.slug}`} title={event.title} />
        </div>

        {event.contact && (event.contact.phone || event.contact.email) ? <aside className="mt-6 rounded-2xl border border-primary/15 bg-surface-container-low p-6"><h2 className="font-editorial text-headline-sm font-bold text-primary">Kontak Penyelenggara</h2><div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-body-sm text-body-sm text-text-body">{event.contact.name ? <strong className="text-on-surface">{event.contact.name}</strong> : null}{event.contact.phone ? <a className="font-bold text-primary" href={`tel:${event.contact.phone}`}>{event.contact.phone}</a> : null}{event.contact.email ? <a className="font-bold text-primary" href={`mailto:${event.contact.email}`}>{event.contact.email}</a> : null}</div></aside> : null}
        <RelatedContentSection
          archiveHref="/agenda"
          archiveLabel="Lihat semua agenda"
          items={relatedEvents.map((related) => ({
            date: formatEventDate(related.startDate),
            description: related.description,
            eyebrow: getEventTypeLabel(related.eventType),
            href: `/agenda/${related.slug}`,
            imageURL: getEventImageURL(related.poster),
            title: related.title,
          }))}
          title="Agenda Terkait"
        />
        <Link className="mt-8 inline-flex items-center gap-2 font-label-sm text-label-sm font-bold text-primary hover:text-emerald-deep" href="/agenda"><ArrowLeft aria-hidden="true" className="size-4" /> Kembali ke semua agenda</Link>
      </div>
    </article>
  )
}
