import type { Metadata } from 'next'
import Link from 'next/link'
import { Search, SearchX } from 'lucide-react'

import { ContentList } from '@/components/content/ContentList'
import { ArchivePagination } from '@/components/shared/ArchivePagination'
import { contentTypes, type ContentCollection } from '@/lib/content-items'
import { createPageMetadata } from '@/lib/metadata'
import { firstParam, parsePage } from '@/lib/pagination'
import { MIN_QUERY_LENGTH, searchSite } from '@/lib/search'

export const generateMetadata = (): Promise<Metadata> => createPageMetadata({
  description: 'Cari artikel, berita, dawuh, khazanah, agenda, dan media di seluruh arsip guskikin.id.',
  noIndex: true,
  path: '/cari',
  title: 'Pencarian',
})

type SearchParams = Promise<{
  jenis?: string | string[]
  page?: string | string[]
  q?: string | string[]
}>

const collections = Object.keys(contentTypes) as ContentCollection[]

const buildSearchURL = (query: string, collection: ContentCollection | null, page = 1) => {
  const params = new URLSearchParams({ q: query })
  if (collection) params.set('jenis', contentTypes[collection].slug)
  if (page > 1) params.set('page', String(page))
  return `/cari?${params}`
}

const pillClass = (isActive: boolean) =>
  `rounded-full border px-4 py-2 font-label-sm text-label-sm font-bold transition-colors ${isActive ? 'border-primary bg-primary text-white' : 'border-border bg-white text-text-body hover:border-primary/30 hover:text-primary'}`

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const query = firstParam(params.q)
  const type = firstParam(params.jenis)
  const collection = collections.find((name) => contentTypes[name].slug === type) ?? null
  const response = await searchSite({ collection, page: parsePage(params.page), query })

  return (
    <div className="min-h-[70vh] bg-[#f7f9fc]">
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-container-max px-gutter-mobile py-10 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-14">
          <p className="font-label-sm text-label-sm font-bold uppercase tracking-[0.12em] text-secondary">
            Pencarian Global
          </p>
          <h1 className="mt-2 font-editorial text-headline-xl-mobile font-bold text-primary lg:text-headline-xl">
            Temukan dari seluruh khazanah
          </h1>
          <p className="mt-3 max-w-2xl font-body-md text-body-md leading-7 text-text-body">
            Pencarian mencakup judul dan isi seluruh artikel, berita, dawuh, khazanah, agenda, media, dan komunitas.
          </p>

          <form action="/cari" className="mt-7 flex max-w-3xl flex-col gap-3 sm:flex-row" method="get">
            <label className="flex min-h-14 flex-1 items-center gap-3 rounded-xl border border-border bg-white px-4 shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
              <Search aria-hidden="true" className="size-5 shrink-0 text-primary" />
              <span className="sr-only">Kata kunci pencarian</span>
              <input
                autoFocus
                className="w-full bg-transparent font-body-md text-body-md text-on-surface outline-none placeholder:text-text-body/65"
                defaultValue={query}
                minLength={MIN_QUERY_LENGTH}
                name="q"
                placeholder="Ketik judul, tema, tokoh, atau lokasi..."
                required
                type="search"
              />
            </label>
            <button className="min-h-14 rounded-xl bg-primary px-6 font-label-md text-label-md font-bold text-white transition-colors hover:bg-emerald-deep" type="submit">
              Cari sekarang
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-container-max px-gutter-mobile py-10 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-12">
        {query.length < MIN_QUERY_LENGTH ? (
          <div className="rounded-2xl border border-dashed border-primary/25 bg-white px-6 py-14 text-center">
            <Search aria-hidden="true" className="mx-auto size-9 text-primary/45" />
            <h2 className="mt-4 font-editorial text-headline-md font-bold text-text-headline">
              Masukkan sedikitnya dua karakter
            </h2>
            <p className="mt-2 font-body-sm text-body-sm text-text-body">
              Contoh: pesantren, fiqih, kebangsaan, atau nama kota.
            </p>
          </div>
        ) : response.error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
            <h2 className="font-editorial text-headline-md font-bold">Pencarian belum dapat dimuat</h2>
            <p className="mt-2 font-body-sm text-body-sm">Silakan coba kembali beberapa saat lagi.</p>
          </div>
        ) : response.total ? (
          <>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
              <div>
                <p className="font-label-sm text-label-sm font-bold uppercase tracking-[0.12em] text-secondary">
                  Hasil Pencarian
                </p>
                <h2 className="mt-1 font-editorial text-headline-md font-bold text-text-headline">
                  “{query}”
                </h2>
              </div>
              <p className="font-caption text-caption text-text-body">
                {response.total} hasil ditemukan
              </p>
            </div>

            <nav aria-label="Jenis hasil" className="mb-6 flex flex-wrap gap-2">
              <Link
                aria-current={!collection ? 'page' : undefined}
                className={pillClass(!collection)}
                href={buildSearchURL(query, null)}
              >
                Semua ({response.total})
              </Link>
              {collections
                .filter((name) => response.counts[name] || name === collection)
                .map((name) => (
                  <Link
                    aria-current={name === collection ? 'page' : undefined}
                    className={pillClass(name === collection)}
                    href={buildSearchURL(query, name)}
                    key={name}
                  >
                    {contentTypes[name].label} ({response.counts[name] ?? 0})
                  </Link>
                ))}
            </nav>

            {response.results.length ? (
              <ContentList items={response.results} />
            ) : (
              <p className="rounded-2xl border border-dashed border-primary/25 bg-white p-8 font-body-md text-body-md text-text-body">
                Tidak ada hasil untuk jenis ini. Pilih jenis lain di atas.
              </p>
            )}
            <ArchivePagination
              getHref={(target) => buildSearchURL(query, collection, target)}
              label="Navigasi hasil pencarian"
              page={response.page}
              totalPages={response.totalPages}
            />
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-primary/25 bg-white px-6 py-14 text-center">
            <SearchX aria-hidden="true" className="mx-auto size-9 text-primary/45" />
            <h2 className="mt-4 font-editorial text-headline-md font-bold text-text-headline">
              Tidak ada hasil untuk “{query}”
            </h2>
            <p className="mx-auto mt-2 max-w-md font-body-sm text-body-sm leading-6 text-text-body">
              Coba kata yang lebih singkat, ejaan lain, atau tema yang lebih umum.
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
