import Link from 'next/link'
import type { ReactNode } from 'react'

import { ContentList } from '@/components/content/ContentList'
import { ArchivePagination } from '@/components/shared/ArchivePagination'
import type { ContentItem } from '@/lib/content-items'

/** Page body shared by tags and authors: a heading followed by everything that belongs to it. */
export function ContentListing({
  children,
  items,
  label,
  page,
  path,
  title,
  total,
  totalPages,
  unit,
}: {
  children?: ReactNode
  items: ContentItem[]
  label: string
  page: number
  path: string
  title: string
  total: number
  totalPages: number
  unit: string
}) {
  return (
    <div className="min-h-[70vh] bg-cream-bg">
      <header className="border-b border-border bg-white">
        <div className="mx-auto max-w-4xl px-gutter-mobile py-10 sm:px-gutter-tablet lg:py-14">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-label-sm text-label-sm text-text-body">
            <Link className="hover:text-primary" href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span className="font-bold text-primary">{label}</span>
          </nav>
          {children ?? (
            <h1 className="mt-7 break-words font-editorial text-headline-xl-mobile font-bold leading-[1.1] text-primary lg:text-headline-xl">
              {title}
            </h1>
          )}
        </div>
      </header>

      <section aria-labelledby="listing-title" className="mx-auto max-w-4xl px-gutter-mobile py-10 sm:px-gutter-tablet">
        <h2 className="mb-5 font-editorial text-headline-sm font-bold text-primary" id="listing-title">
          {total ? `${total} ${unit}` : 'Belum ada isi'}
        </h2>
        {items.length ? (
          <ContentList items={items} />
        ) : (
          <p className="rounded-2xl border border-dashed border-primary/25 bg-white p-8 font-body-md text-body-md text-text-body">
            Belum ada yang diterbitkan di sini. Lihat <Link className="font-bold text-primary underline-offset-4 hover:underline" href="/artikel">semua artikel</Link>.
          </p>
        )}
        <ArchivePagination
          getHref={(target) => (target > 1 ? `${path}?page=${target}` : path)}
          label="Navigasi halaman"
          page={page}
          totalPages={totalPages}
        />
      </section>
    </div>
  )
}
