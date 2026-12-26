import type { Metadata } from 'next'
import Link from 'next/link'

import { ScholarPortrait } from '@/components/sanad/ScholarPortrait'
import { createPageMetadata, getContentPath } from '@/lib/metadata'
import { formatLifetime, getScholars } from '@/lib/sanad'

export const dynamic = 'force-dynamic'

export const generateMetadata = (): Promise<Metadata> => createPageMetadata({
  description: 'Daftar ulama dalam sanad keilmuan, beserta guru dan muridnya.',
  path: '/khazanah/sanad',
  title: 'Sanad Keilmuan',
})

export default async function SanadPage() {
  const scholars = await getScholars()

  return (
    <div className="min-h-[70vh] bg-cream-bg">
      <header className="border-b border-border bg-white">
        <div className="mx-auto max-w-container-max px-gutter-mobile py-8 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-12">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-label-sm text-label-sm text-text-body">
            <Link className="hover:text-primary" href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <Link className="hover:text-primary" href="/khazanah">Khazanah Pemikiran</Link>
            <span aria-hidden="true">/</span>
            <span className="font-bold text-primary">Sanad Keilmuan</span>
          </nav>
          <h1 className="mt-7 font-editorial text-headline-xl-mobile font-bold leading-[1.08] text-primary lg:text-headline-xl">
            Sanad Keilmuan
          </h1>
          <p className="mt-4 max-w-2xl font-body-lg text-body-lg leading-8 text-text-body">
            Mata rantai guru dan murid. Buka satu nama untuk membaca riwayat dan jalur sanadnya.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-container-max px-gutter-mobile py-10 sm:px-gutter-tablet lg:px-gutter-desktop">
        {scholars.length ? (
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {scholars.map((scholar) => (
              <li className="flex items-start gap-4 rounded-2xl border border-border bg-white p-5" key={scholar.id}>
                <ScholarPortrait name={scholar.name} portrait={scholar.portrait} size={64} />
                <div className="min-w-0">
                  <h2 className="break-words font-editorial text-headline-sm font-bold leading-snug text-primary">
                    <Link className="hover:text-emerald-deep" href={getContentPath('khazanah/sanad', scholar.slug)}>
                      {scholar.name}
                    </Link>
                  </h2>
                  <p className="mt-1 font-body-sm text-body-sm text-text-body">
                    {[formatLifetime(scholar), scholar.locations?.join(', ')].filter(Boolean).join(' · ')}
                  </p>
                  {scholar.teachers.length ? (
                    <p className="mt-2 font-body-sm text-body-sm text-on-surface">
                      Berguru kepada {scholar.teachers.map(({ name }) => name).join(', ')}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-primary/25 bg-white p-8 font-body-md text-body-md text-text-body">
            Data sanad sedang disusun redaksi. Sementara itu, baca{' '}
            <Link className="font-bold text-primary underline-offset-4 hover:underline" href="/khazanah">naskah di khazanah</Link>.
          </p>
        )}
      </div>
    </div>
  )
}
