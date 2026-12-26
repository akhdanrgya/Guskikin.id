import { ArrowRight, CalendarDays, Clock3, Newspaper, Search } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { ArticleImage } from '@/components/articles/ArticleImage'
import { AuthorProfile } from '@/components/authors/AuthorProfile'
import { ArchivePagination } from '@/components/shared/ArchivePagination'
import { createArchiveMetadata } from '@/lib/metadata'
import {
  formatNewsDate,
  getNewsArchive,
  getNewsAuthors,
  getNewsCategory,
  NEWS_PAGE_SIZE,
} from '@/lib/news'
import { getReadingTime } from '@/lib/reading-time'
import type { News } from '@/payload-types'

export const dynamic = 'force-dynamic'

type SearchParams = Promise<{
  kategori?: string | string[]
  page?: string | string[]
  q?: string | string[]
}>

const firstValue = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value)

const buildNewsURL = ({
  category,
  page,
  query,
}: {
  category?: string
  page?: number
  query?: string
}) => {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (category) params.set('kategori', category)
  if (page && page > 1) params.set('page', String(page))
  const search = params.toString()
  return search ? `/berita?${search}` : '/berita'
}

function NewsCard({ record }: { record: News }) {
  const category = getNewsCategory(record)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_16px_34px_rgba(15,81,50,0.08)]">
      <Link
        aria-label={`Baca berita: ${record.title}`}
        className="relative block aspect-[16/9] overflow-hidden bg-surface-container-low"
        href={`/berita/${record.slug}`}
        prefetch={false}
      >
        <ArticleImage
          className="transition-transform duration-500 group-hover:scale-[1.025]"
          fallback
          image={record.featuredImage}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 31vw"
        />
        {record.isBreaking ? (
          <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1 font-label-sm text-label-sm font-bold uppercase tracking-wide text-white shadow-sm">
            Terkini
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3 font-label-sm text-label-sm">
          <span className="font-bold text-secondary">{category?.title || 'Kabar Guskikin'}</span>
          <span className="inline-flex items-center gap-1.5 text-text-body">
            <CalendarDays aria-hidden="true" className="size-3.5" />
            {formatNewsDate(record.publishedAt || record.createdAt)}
          </span>
        </div>
        <h2 className="mt-4 font-editorial text-headline-md font-bold leading-tight text-text-headline">
          <Link className="transition-colors hover:text-primary" href={`/berita/${record.slug}`} prefetch={false}>
            {record.title}
          </Link>
        </h2>
        {record.excerpt ? (
          <p className="mt-3 line-clamp-3 font-body-sm text-body-sm leading-6 text-text-body">
            {record.excerpt}
          </p>
        ) : null}
        <AuthorProfile author={getNewsAuthors(record)[0]} className="mt-5" compact />
        <Link
          className="mt-auto inline-flex items-center gap-1.5 border-t border-border pt-5 font-label-sm text-label-sm font-bold text-primary"
          href={`/berita/${record.slug}`}
          prefetch={false}
        >
          Baca berita
          <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  )
}

function FeaturedNews({ record }: { record: News }) {
  const category = getNewsCategory(record)
  const href = `/berita/${record.slug}`

  return (
    <article className="mb-10 grid overflow-hidden rounded-2xl border border-border bg-white shadow-[0_12px_40px_rgba(15,81,50,0.07)] lg:grid-cols-[1.32fr_0.95fr]">
      <div className="relative min-h-[16rem] overflow-hidden bg-primary lg:min-h-[26rem]">
        <ArticleImage fallback image={record.featuredImage} priority sizes="(max-width: 1024px) 100vw, 56vw" />
        <span className="absolute left-5 top-5 rounded-full bg-[#f4b000] px-3 py-1 font-label-sm text-label-sm font-bold text-[#3c2900]">
          Berita Pilihan
        </span>
      </div>
      <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-label-sm text-label-sm text-text-body">
          <span className="font-bold text-secondary">{category?.title || 'Kabar Guskikin'}</span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-3.5" />
            {formatNewsDate(record.publishedAt || record.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 aria-hidden="true" className="size-3.5" />
            {getReadingTime(record)} menit baca
          </span>
        </div>
        <h2 className="mt-5 font-editorial text-[2rem] font-bold leading-[1.16] tracking-tight text-text-headline lg:text-[2.35rem]">
          <Link className="transition-colors hover:text-primary" href={href} prefetch={false}>
            {record.title}
          </Link>
        </h2>
        {record.excerpt ? (
          <p className="mt-4 line-clamp-4 font-body-md text-body-md leading-7 text-text-body">{record.excerpt}</p>
        ) : null}
        <Link
          className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3 font-label-md text-label-md font-bold text-white transition-colors hover:bg-emerald-deep"
          href={href}
          prefetch={false}
        >
          Baca berita <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </article>
  )
}

const categoryPillClass = (isActive: boolean) =>
  `rounded-full border px-4 py-2 font-label-sm text-label-sm font-bold transition-colors ${isActive ? 'border-primary bg-primary text-white' : 'border-border bg-white text-text-body hover:border-primary/30 hover:text-primary'}`

export const generateMetadata = ({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> =>
  createArchiveMetadata(
    {
      description:
        'Kabar terbaru, kegiatan, dan informasi resmi dari Gus Kikin dan guskikin.id.',
      path: '/berita',
      title: 'Berita',
    },
    searchParams,
  )

export default async function NewsArchivePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const query = firstValue(params.q)?.trim() || ''
  const categorySlug = firstValue(params.kategori) || ''
  const requestedPage = Number.parseInt(firstValue(params.page) || '1', 10)
  const page = Number.isFinite(requestedPage) ? Math.max(1, requestedPage) : 1
  const archive = await getNewsArchive({ categorySlug, page, query })
  const activeCategory = archive.categories.find((category) => category.slug === categorySlug)
  const start = archive.totalDocs ? (archive.page - 1) * NEWS_PAGE_SIZE + 1 : 0
  const end = Math.min(start + archive.records.length - 1, archive.totalDocs)

  return (
    <div className="min-h-[70vh] bg-[#f7f9fc]">
      <div className="border-b border-border bg-surface-container-low">
        <div className="mx-auto max-w-container-max px-gutter-mobile py-4 font-label-sm text-label-sm sm:px-gutter-tablet lg:px-gutter-desktop">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-text-body">
            <Link className="hover:text-primary" href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span className="font-bold text-primary">Berita</span>
          </nav>
        </div>
      </div>

      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-container-max px-gutter-mobile py-12 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 font-label-sm text-label-sm font-bold uppercase tracking-wide text-primary ring-1 ring-emerald-100">
            <Newspaper aria-hidden="true" className="size-4" /> Kabar resmi
          </span>
          <h1 className="mt-5 max-w-4xl font-editorial text-headline-xl-mobile font-bold leading-[1.06] tracking-tight text-primary lg:text-headline-xl">
            Berita &amp; Kegiatan Terkini
          </h1>
          <p className="mt-5 max-w-3xl font-body-lg text-body-lg leading-8 text-text-body">
            Informasi terbaru seputar kegiatan, silaturahmi, pesantren, dan agenda resmi Gus Kikin.
          </p>
          <form action="/berita" className="mt-9 flex max-w-3xl flex-col gap-3 rounded-2xl border border-border bg-surface-muted p-3 sm:flex-row" method="get">
            <label className="flex min-h-12 flex-1 items-center gap-3 rounded-xl border border-border bg-white px-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
              <Search aria-hidden="true" className="size-4 text-text-body" />
              <span className="sr-only">Cari berita</span>
              <input className="w-full bg-transparent font-body-sm text-body-sm outline-none" defaultValue={query} name="q" placeholder="Cari berita atau kegiatan..." type="search" />
            </label>
            {activeCategory ? <input name="kategori" type="hidden" value={activeCategory.slug} /> : null}
            <button className="min-h-12 rounded-xl bg-primary px-6 font-label-sm text-label-sm font-bold text-white hover:bg-emerald-deep" type="submit">
              Cari berita
            </button>
          </form>
          {archive.categories.length ? (
            <nav aria-label="Kategori berita" className="mt-4 flex flex-wrap gap-2">
              <Link
                aria-current={!activeCategory ? 'page' : undefined}
                className={categoryPillClass(!activeCategory)}
                href={buildNewsURL({ query })}
              >
                Semua berita
              </Link>
              {archive.categories.map((category) => (
                <Link
                  aria-current={activeCategory?.id === category.id ? 'page' : undefined}
                  className={categoryPillClass(activeCategory?.id === category.id)}
                  href={buildNewsURL({ category: category.slug, query })}
                  key={category.id}
                >
                  {category.title}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-container-max px-gutter-mobile py-10 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-12">
        {archive.error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
            <h2 className="font-editorial text-headline-md font-bold">Berita belum dapat dimuat</h2>
            <p className="mt-2 font-body-sm text-body-sm">Silakan coba kembali beberapa saat lagi.</p>
          </div>
        ) : null}

        {archive.featured ? <FeaturedNews record={archive.featured} /> : null}

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
          <div>
            <span className="font-label-sm text-label-sm font-bold uppercase tracking-[0.12em] text-secondary">Ruang Kabar</span>
            <h2 className="mt-1 font-editorial text-headline-md font-bold text-text-headline">
              {query ? `Hasil pencarian “${query}”` : activeCategory ? activeCategory.title : 'Berita Terbaru'}
            </h2>
          </div>
          <p className="font-caption text-caption text-text-body">
            {archive.totalDocs
              ? `Menampilkan ${start}–${end} dari ${archive.totalDocs} berita`
              : archive.featured ? null : 'Belum ada berita'}
          </p>
        </div>

        {archive.records.length ? (
          <div className="grid items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
            {archive.records.map((record) => <NewsCard key={record.id} record={record} />)}
          </div>
        ) : !archive.error && !archive.featured ? (
          <div className="rounded-2xl border border-dashed border-primary/25 bg-white px-6 py-16 text-center">
            <Newspaper aria-hidden="true" className="mx-auto size-10 text-primary/40" />
            <h2 className="mt-4 font-editorial text-headline-md font-bold text-primary">
              {query ? 'Belum ada berita yang cocok' : 'Berita sedang dipersiapkan'}
            </h2>
            <p className="mx-auto mt-2 max-w-md font-body-sm text-body-sm leading-6 text-text-body">
              {query
                ? 'Coba kata kunci lain atau kembali ke semua berita.'
                : 'Tim redaksi sedang menyiapkan kabar terbaru untuk ditampilkan di sini.'}
            </p>
          </div>
        ) : null}

        <ArchivePagination
          getHref={(target) => buildNewsURL({ category: activeCategory?.slug, page: target, query })}
          label="Navigasi halaman berita"
          page={archive.page}
          totalPages={archive.totalPages}
        />
      </section>
    </div>
  )
}
