import { Search, Signpost } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Halaman tidak ditemukan | guskikin.id' }

const destinations = [
  { href: '/berita', label: 'Berita' },
  { href: '/artikel', label: 'Artikel' },
  { href: '/dawuh', label: 'Dawuh' },
  { href: '/agenda', label: 'Agenda' },
  { href: '/khazanah', label: 'Khazanah' },
  { href: '/media', label: 'Multimedia' },
]

export default function NotFound() {
  return (
    <div className="bg-cream-bg">
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-gutter-mobile py-16 text-center sm:px-gutter-tablet">
        <Signpost aria-hidden="true" className="size-10 text-secondary" />
        <h1 className="mt-6 font-editorial text-headline-xl-mobile font-bold leading-tight text-primary">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-4 font-body-md text-body-md leading-7 text-text-body">
          Alamatnya mungkin salah ketik, atau halamannya sudah dipindahkan. Cari judul atau topiknya di bawah ini.
        </p>
        <form action="/cari" className="mt-8 flex w-full flex-col gap-3 sm:flex-row" method="get">
          <label className="flex min-h-12 flex-1 items-center gap-3 rounded-xl border border-border bg-white px-4 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
            <Search aria-hidden="true" className="size-4 shrink-0 text-text-body" />
            <span className="sr-only">Kata kunci pencarian</span>
            <input
              className="w-full bg-transparent font-body-sm text-body-sm text-on-surface outline-none placeholder:text-text-body/70"
              minLength={2}
              name="q"
              placeholder="Cari di seluruh arsip..."
              required
              type="search"
            />
          </label>
          <button
            className="min-h-12 rounded-xl bg-primary px-6 font-label-sm text-label-sm font-bold text-white hover:bg-emerald-deep"
            type="submit"
          >
            Cari
          </button>
        </form>
        <nav aria-label="Rubrik" className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-3">
          {destinations.map(({ href, label }) => (
            <Link
              className="font-label-md text-label-md font-bold text-primary underline-offset-4 hover:underline"
              href={href}
              key={href}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  )
}
