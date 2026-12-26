import { ArrowRight, Search, UsersRound } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { communityTypeIcons } from '@/components/community/communityTypeIcons'
import { ArchivePagination } from '@/components/shared/ArchivePagination'
import {
  COMMUNITY_PAGE_SIZE,
  communityTypeLabels,
  communityTypes,
  getCommunityArchive,
  getCommunityImage,
  type CommunityFilters,
} from '@/lib/community'
import { createArchiveMetadata } from '@/lib/metadata'
import { getRichTextExcerpt } from '@/lib/rich-text'
import type { CommunityPost } from '@/payload-types'

export const dynamic = 'force-dynamic'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const firstValue = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? ''

const buildCommunityURL = ({ query, type }: CommunityFilters, page = 1) => {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (type) params.set('jenis', type)
  if (page > 1) params.set('page', String(page))
  const search = params.toString()
  return search ? `/komunitas?${search}` : '/komunitas'
}

const pillClass = (active: boolean) =>
  `rounded-full px-4 py-2 font-label-sm text-label-sm font-semibold ${active ? 'bg-primary text-white' : 'bg-surface-container-low text-text-body hover:text-primary'}`

const CommunityCard = ({ record }: { record: CommunityPost }) => {
  const Icon = communityTypeIcons[record.type]
  const excerpt = getRichTextExcerpt(record.content, 140)
  const image = getCommunityImage(record.image)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white transition-[border-color,box-shadow] duration-300 hover:border-primary/25 hover:shadow-[0_14px_32px_rgba(15,81,50,0.08)]">
      <div className="relative aspect-[16/9] overflow-hidden bg-surface-container-low">
        {image ? (
          <Image
            alt={image.alt}
            className="object-cover"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            src={image.src}
          />
        ) : (
          <span className="grid size-full place-items-center text-primary/35">
            <Icon aria-hidden="true" className="size-10" strokeWidth={1.5} />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="font-label-sm text-label-sm font-bold text-secondary">
          {communityTypeLabels[record.type]}
        </p>
        <h3 className="mt-2 break-words font-editorial text-headline-sm font-bold leading-snug text-primary">
          <Link className="transition-colors hover:text-emerald-deep" href={`/komunitas/${record.slug}`}>
            {record.title}
          </Link>
        </h3>
        {excerpt ? (
          <p className="mt-3 font-body-sm text-body-sm leading-6 text-on-surface-variant">{excerpt}</p>
        ) : null}
        <Link
          aria-label={`Lihat selengkapnya: ${record.title}`}
          className="mt-auto inline-flex items-center gap-1 pt-5 font-label-sm text-label-sm font-bold text-primary"
          href={`/komunitas/${record.slug}`}
        >
          Lihat selengkapnya
          <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  )
}

export const generateMetadata = ({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> =>
  createArchiveMetadata(
    {
      description:
        'Kabar alumni, jamaah, organisasi, kegiatan sosial, dan program komunitas dari jejaring Tebuireng.',
      path: '/komunitas',
      title: 'Komunitas',
    },
    searchParams,
  )

export default async function CommunityPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const requestedType = firstValue(params.jenis)
  const filters: CommunityFilters = {
    query: firstValue(params.q).trim(),
    type: communityTypes.find((value) => value === requestedType) ?? null,
  }
  const requestedPage = Number.parseInt(firstValue(params.page), 10)
  const page = Number.isSafeInteger(requestedPage) ? Math.max(1, requestedPage) : 1
  const archive = await getCommunityArchive({ ...filters, page })
  const { query, type } = filters
  const isNarrowed = Boolean(query || type || page > 1)
  const start = (archive.page - 1) * COMMUNITY_PAGE_SIZE + 1
  const end = start + archive.records.length - 1

  return (
    <div className="bg-cream-bg">
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-container-max px-gutter-mobile py-8 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-label-sm text-label-sm text-text-body"
          >
            <Link className="hover:text-primary" href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span className="font-bold text-primary">Komunitas</span>
          </nav>
          <h1 className="mt-7 max-w-4xl font-editorial text-headline-xl-mobile font-bold leading-[1.08] tracking-tight text-primary lg:text-headline-xl">
            Komunitas Tebuireng
          </h1>
          <p className="mt-4 max-w-3xl font-body-lg text-body-lg leading-8 text-text-body">
            Kabar alumni, jamaah, organisasi, kegiatan sosial, dan program dari jejaring Tebuireng.
          </p>

          <form
            action="/komunitas"
            className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"
            method="get"
          >
            <label className="flex min-h-12 flex-1 items-center gap-3 rounded-xl border border-border bg-white px-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
              <Search aria-hidden="true" className="size-4 shrink-0 text-text-body" />
              <span className="sr-only">Cari komunitas</span>
              <input
                className="w-full bg-transparent font-body-sm text-body-sm text-on-surface outline-none placeholder:text-text-body/70"
                defaultValue={query}
                name="q"
                placeholder="Cari nama komunitas atau kegiatan..."
                type="search"
              />
            </label>
            {type ? <input name="jenis" type="hidden" value={type} /> : null}
            <button
              className="min-h-12 rounded-xl bg-primary px-6 font-label-sm text-label-sm font-bold text-white hover:bg-emerald-deep"
              type="submit"
            >
              Cari
            </button>
          </form>

          {archive.types.length ? (
            <nav aria-label="Filter jenis komunitas" className="mt-4 flex flex-wrap gap-2">
              <Link
                aria-current={!type ? 'page' : undefined}
                className={pillClass(!type)}
                href={buildCommunityURL({ query, type: null })}
              >
                Semua
              </Link>
              {communityTypes
                .filter((value) => archive.types.includes(value) || value === type)
                .map((value) => (
                  <Link
                    aria-current={type === value ? 'page' : undefined}
                    className={pillClass(type === value)}
                    href={buildCommunityURL({ query, type: value })}
                    key={value}
                  >
                    {communityTypeLabels[value]}
                  </Link>
                ))}
            </nav>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-container-max px-gutter-mobile py-10 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-12">
        {archive.error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
            <h2 className="font-editorial text-headline-md font-bold">Komunitas belum dapat dimuat</h2>
            <p className="mt-2 font-body-md text-body-md">Silakan muat ulang halaman beberapa saat lagi.</p>
          </div>
        ) : archive.records.length ? (
          <>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
              <h2 className="font-editorial text-headline-md font-bold text-primary">
                {query ? `Hasil pencarian “${query}”` : type ? communityTypeLabels[type] : 'Kabar komunitas'}
              </h2>
              <p className="font-caption text-caption text-text-body">
                Menampilkan {start}–{end} dari {archive.totalDocs}
              </p>
            </div>
            <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
              {archive.records.map((record) => <CommunityCard key={record.id} record={record} />)}
            </div>
            <ArchivePagination
              getHref={(number) => buildCommunityURL(filters, number)}
              label="Navigasi halaman komunitas"
              page={archive.page}
              totalPages={archive.totalPages}
            />
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-primary/25 bg-white px-6 py-14 text-center">
            <UsersRound aria-hidden="true" className="mx-auto size-9 text-primary/45" />
            <h2 className="mt-4 font-editorial text-headline-md font-bold text-primary">
              {isNarrowed ? 'Tidak ada komunitas yang cocok' : 'Ruang komunitas sedang disiapkan'}
            </h2>
            <p className="mx-auto mt-2 max-w-md font-body-sm text-body-sm leading-6 text-text-body">
              {isNarrowed
                ? 'Coba kata kunci atau jenis lain.'
                : 'Redaksi sedang menyiapkan cerita pertama. Sementara itu, silakan baca berita terbaru.'}
            </p>
            <Link
              className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 font-label-sm text-label-sm font-bold text-white"
              href={isNarrowed ? '/komunitas' : '/berita'}
            >
              {isNarrowed ? 'Lihat semua komunitas' : 'Baca berita'}
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}
