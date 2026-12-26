import { ArrowRight, LibraryBig, Search } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { ArchivePagination } from '@/components/shared/ArchivePagination'
import {
  getKhazanahArchive,
  isKhazanahTopic,
  KHAZANAH_PAGE_SIZE,
  khazanahTypeLabels,
  khazanahTypes,
  type KhazanahFilters,
  type KhazanahSort,
} from '@/lib/khazanah'
import { createArchiveMetadata } from '@/lib/metadata'
import { getRichTextExcerpt } from '@/lib/rich-text'
import type { Khazanah } from '@/payload-types'

export const dynamic = 'force-dynamic'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const firstValue = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? ''

const parseFilters = (params: Awaited<SearchParams>): KhazanahFilters => {
  const sort = firstValue(params.urut)
  const type = firstValue(params.jenis)
  const year = firstValue(params.tahun)

  return {
    query: firstValue(params.q).trim(),
    sort: sort === 'terlama' || sort === 'judul' ? sort : 'terbaru',
    topicSlug: firstValue(params.topik),
    type: khazanahTypes.find((value) => value === type) ?? null,
    year: /^\d{1,4}$/.test(year) ? Number(year) : null,
  }
}

const buildKhazanahURL = (filters: KhazanahFilters, page = 1) => {
  const params = new URLSearchParams()
  if (filters.query) params.set('q', filters.query)
  if (filters.type) params.set('jenis', filters.type)
  if (filters.topicSlug) params.set('topik', filters.topicSlug)
  if (filters.year != null) params.set('tahun', String(filters.year))
  if (filters.sort !== 'terbaru') params.set('urut', filters.sort)
  if (page > 1) params.set('page', String(page))
  const search = params.toString()
  return search ? `/khazanah?${search}` : '/khazanah'
}

const sortOptions: { label: string; value: KhazanahSort }[] = [
  { label: 'Baru ditambahkan', value: 'terbaru' },
  { label: 'Tahun terlama', value: 'terlama' },
  { label: 'Judul A–Z', value: 'judul' },
]

const selectClass =
  'min-h-12 w-full min-w-0 rounded-xl border border-border bg-white px-4 font-body-sm text-body-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/10'

const pillClass = (active: boolean) =>
  `rounded-full px-4 py-2 font-label-sm text-label-sm font-semibold ${active ? 'bg-primary text-white' : 'bg-surface-container-low text-text-body hover:text-primary'}`

const KhazanahCard = ({ record }: { record: Khazanah }) => {
  const topic = isKhazanahTopic(record.topic) ? record.topic : null
  const excerpt = getRichTextExcerpt(record.content)
  const meta = [topic?.title, record.source].filter(Boolean).join(' · ')

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border bg-white p-5 transition-[border-color,box-shadow] duration-300 hover:border-primary/25 hover:shadow-[0_14px_32px_rgba(15,81,50,0.08)] sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <span className="rounded-full bg-surface-container-low px-3 py-1 font-label-sm text-label-sm font-bold text-primary">
          {khazanahTypeLabels[record.type]}
        </span>
        {record.year ? (
          <span className="font-label-sm text-label-sm font-semibold text-secondary">{record.year}</span>
        ) : null}
      </div>
      <h3 className="mt-4 font-editorial text-headline-md font-bold leading-tight text-primary">
        <Link className="transition-colors hover:text-emerald-deep" href={`/khazanah/${record.slug}`}>
          {record.title}
        </Link>
      </h3>
      {excerpt ? (
        <p className="mt-3 font-body-sm text-body-sm leading-6 text-on-surface-variant">{excerpt}</p>
      ) : null}
      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
        <p className="min-w-0 font-caption text-caption leading-5 text-text-body">{meta}</p>
        <Link
          aria-label={`Baca naskah: ${record.title}`}
          className="inline-flex shrink-0 items-center gap-1 font-label-sm text-label-sm font-bold text-primary"
          href={`/khazanah/${record.slug}`}
        >
          Baca naskah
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
        'Pustaka digital naskah khotbah, transkrip pengajian, esai, kajian, dan dokumen keilmuan di guskikin.id.',
      path: '/khazanah',
      title: 'Khazanah Pemikiran',
    },
    searchParams,
  )

export default async function KhazanahPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const filters = parseFilters(params)
  const requestedPage = Number.parseInt(firstValue(params.page), 10)
  const page = Number.isSafeInteger(requestedPage) ? Math.max(1, requestedPage) : 1
  const archive = await getKhazanahArchive({ ...filters, page })
  const { query, sort, topicSlug, type, year } = filters
  const hasFilter = Boolean(query || type || topicSlug || year != null)
  const start = (archive.page - 1) * KHAZANAH_PAGE_SIZE + 1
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
            <span className="font-bold text-primary">Khazanah Pemikiran</span>
          </nav>
          <h1 className="mt-7 max-w-4xl font-editorial text-headline-xl-mobile font-bold leading-[1.08] tracking-tight text-primary lg:text-headline-xl">
            Khazanah Pemikiran
          </h1>
          <p className="mt-4 max-w-3xl font-body-lg text-body-lg leading-8 text-text-body">
            Naskah khotbah, transkrip pengajian, esai, kajian, dan dokumen keilmuan dalam satu pustaka.
          </p>
          <Link
            className="mt-4 inline-flex items-center gap-2 font-label-md text-label-md font-bold text-primary underline-offset-4 hover:underline"
            href="/khazanah/sanad"
          >
            Lihat sanad keilmuan <ArrowRight aria-hidden="true" className="size-4" />
          </Link>

          <form
            action="/khazanah"
            className="mt-8 grid gap-3 rounded-2xl border border-border bg-surface-muted p-4 sm:grid-cols-3 lg:grid-cols-[minmax(0,1fr)_12rem_9rem_12rem_auto]"
            method="get"
          >
            <label className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-white px-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 sm:col-span-3 lg:col-span-1">
              <Search aria-hidden="true" className="size-4 shrink-0 text-text-body" />
              <span className="sr-only">Cari khazanah</span>
              <input
                className="w-full bg-transparent font-body-sm text-body-sm text-on-surface outline-none placeholder:text-text-body/70"
                defaultValue={query}
                name="q"
                placeholder="Cari judul atau sumber..."
                type="search"
              />
            </label>
            {type ? <input name="jenis" type="hidden" value={type} /> : null}
            <select aria-label="Topik" className={selectClass} defaultValue={topicSlug} name="topik">
              <option value="">Semua topik</option>
              {archive.topics.map((topic) => (
                <option key={topic.id} value={topic.slug}>{topic.title}</option>
              ))}
            </select>
            <select aria-label="Tahun" className={selectClass} defaultValue={year ?? ''} name="tahun">
              <option value="">Semua tahun</option>
              {archive.years.map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
            <select aria-label="Urutkan" className={selectClass} defaultValue={sort} name="urut">
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <button
              className="min-h-12 rounded-xl bg-primary px-6 font-label-sm text-label-sm font-bold text-white hover:bg-emerald-deep sm:col-span-3 lg:col-span-1"
              type="submit"
            >
              Terapkan
            </button>
          </form>

          {archive.totalAvailable ? (
            <nav aria-label="Filter jenis khazanah" className="mt-4 flex flex-wrap gap-2">
              <Link
                aria-current={!type ? 'page' : undefined}
                className={pillClass(!type)}
                href={buildKhazanahURL({ ...filters, type: null })}
              >
                Semua jenis
              </Link>
              {khazanahTypes
                .filter((value) => archive.typeCounts[value] || value === type)
                .map((value) => (
                  <Link
                    aria-current={type === value ? 'page' : undefined}
                    className={pillClass(type === value)}
                    href={buildKhazanahURL({ ...filters, type: value })}
                    key={value}
                  >
                    {khazanahTypeLabels[value]}
                  </Link>
                ))}
            </nav>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-container-max px-gutter-mobile py-10 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-12">
        {archive.error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
            <h2 className="font-editorial text-headline-md font-bold">Pustaka belum dapat dimuat</h2>
            <p className="mt-2 font-body-md text-body-md">Silakan muat ulang halaman beberapa saat lagi.</p>
          </div>
        ) : archive.records.length ? (
          <>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
              <h2 className="font-editorial text-headline-md font-bold text-primary">
                {query ? `Hasil pencarian “${query}”` : type ? khazanahTypeLabels[type] : 'Koleksi pustaka'}
              </h2>
              <p className="font-caption text-caption text-text-body">
                Menampilkan {start}–{end} dari {archive.totalDocs} naskah
              </p>
            </div>
            <div className="grid items-stretch gap-5 md:grid-cols-2">
              {archive.records.map((record) => <KhazanahCard key={record.id} record={record} />)}
            </div>
            <ArchivePagination
              getHref={(number) => buildKhazanahURL(filters, number)}
              label="Navigasi halaman khazanah"
              page={archive.page}
              totalPages={archive.totalPages}
            />
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-primary/25 bg-white px-6 py-14 text-center">
            <LibraryBig aria-hidden="true" className="mx-auto size-9 text-primary/45" />
            <h2 className="mt-4 font-editorial text-headline-md font-bold text-primary">
              {hasFilter || page > 1 ? 'Tidak ada naskah yang cocok' : 'Pustaka sedang disiapkan'}
            </h2>
            <p className="mx-auto mt-2 max-w-md font-body-sm text-body-sm leading-6 text-text-body">
              {hasFilter || page > 1
                ? 'Coba kata kunci atau filter lain.'
                : 'Redaksi sedang menyiapkan naskah pertama. Sementara itu, silakan baca artikel terbaru.'}
            </p>
            <Link
              className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 font-label-sm text-label-sm font-bold text-white"
              href={hasFilter || page > 1 ? '/khazanah' : '/artikel'}
            >
              {hasFilter || page > 1 ? 'Lihat semua naskah' : 'Baca artikel'}
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}
