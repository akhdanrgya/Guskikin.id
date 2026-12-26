import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { ScholarPortrait } from '@/components/sanad/ScholarPortrait'
import { JsonLd } from '@/components/shared/JsonLd'
import { ShareActions } from '@/components/shared/ShareActions'
import { createPageMetadata, getContentPath } from '@/lib/metadata'
import { getRichTextExcerpt } from '@/lib/rich-text'
import { formatLifetime, getScholarBySlug, getScholarLineage, type ScholarNode } from '@/lib/sanad'
import { createBreadcrumbData } from '@/lib/structured-data'

export const dynamic = 'force-dynamic'

const SECTION = 'khazanah/sanad'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const scholar = await getScholarBySlug((await params).slug)
  if (!scholar) return { title: 'Sanad tidak ditemukan | guskikin.id' }

  return createPageMetadata({
    description: getRichTextExcerpt(scholar.biography, 160) || `Riwayat dan sanad keilmuan ${scholar.name}.`,
    image: typeof scholar.portrait === 'object' ? scholar.portrait?.url : null,
    path: getContentPath(SECTION, scholar.slug),
    title: `${scholar.name}, sanad keilmuan`,
  })
}

const Generation = ({ isLast = false, label, scholars }: { isLast?: boolean; label: string; scholars: ScholarNode[] }) => (
  <li className={`relative pl-8 ${isLast ? '' : 'pb-8 before:absolute before:bottom-0 before:left-[0.4375rem] before:top-3 before:w-0.5 before:bg-primary/25'}`}>
    <span aria-hidden="true" className="absolute left-0 top-1.5 size-4 rounded-full border-[3px] border-primary bg-white" />
    <p className="font-label-sm text-label-sm font-bold text-secondary">{label}</p>
    <ul className="mt-2 space-y-2">
      {scholars.map((scholar) => (
        <li key={scholar.id}>
          <Link
            className="flex items-center gap-3 rounded-xl border border-border bg-white p-3 transition-colors hover:border-primary/30"
            href={getContentPath(SECTION, scholar.slug)}
          >
            <ScholarPortrait name={scholar.name} portrait={scholar.portrait} size={40} />
            <span className="min-w-0">
              <span className="block break-words font-label-md text-label-md font-bold text-primary">{scholar.name}</span>
              <span className="block font-caption text-caption text-text-body">{formatLifetime(scholar)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </li>
)

/** Distance to the scholar, counted from the direct teachers. */
const getGenerationLabel = (distance: number) =>
  distance === 1 ? 'Guru' : distance === 2 ? 'Guru dari guru' : `${distance} generasi di atas`

export default async function ScholarPage({ params }: PageProps) {
  const scholar = await getScholarBySlug((await params).slug)
  if (!scholar) notFound()

  const { generations, students } = await getScholarLineage(scholar.id)
  const lifetime = [formatLifetime(scholar), scholar.locations?.join(', ')].filter(Boolean).join(' · ')
  const path = getContentPath(SECTION, scholar.slug)

  return (
    <article className="bg-cream-bg">
      <JsonLd
        data={createBreadcrumbData([
          { name: 'Khazanah Pemikiran', path: '/khazanah' },
          { name: 'Sanad Keilmuan', path: '/khazanah/sanad' },
          { name: scholar.name, path },
        ])}
      />
      <header className="border-b border-border bg-white">
        <div className="mx-auto max-w-5xl px-gutter-mobile py-10 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-14">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-label-sm text-label-sm text-text-body">
            <Link className="hover:text-primary" href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <Link className="hover:text-primary" href="/khazanah">Khazanah Pemikiran</Link>
            <span aria-hidden="true">/</span>
            <Link className="font-bold text-primary" href="/khazanah/sanad">Sanad Keilmuan</Link>
          </nav>
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
            <ScholarPortrait
              name={scholar.name}
              portrait={scholar.portrait && typeof scholar.portrait === 'object' ? scholar.portrait : null}
              size={120}
            />
            <div className="min-w-0">
              <h1 className="break-words font-editorial text-headline-xl-mobile font-bold leading-[1.1] text-primary lg:text-headline-xl">
                {scholar.name}
              </h1>
              {lifetime ? <p className="mt-2 font-body-md text-body-md text-text-body">{lifetime}</p> : null}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-10 px-gutter-mobile py-10 sm:px-gutter-tablet lg:grid-cols-[minmax(0,1fr)_20rem] lg:px-gutter-desktop">
        <div className="min-w-0">
          {scholar.biography ? (
            <RichText
              className="article-prose rounded-2xl border border-border bg-white px-6 py-8 sm:px-10 sm:py-11"
              data={scholar.biography}
            />
          ) : (
            <p className="rounded-2xl border border-dashed border-primary/25 bg-white p-8 font-body-md text-body-md text-text-body">
              Riwayatnya sedang disusun redaksi.
            </p>
          )}
          <div className="mt-8">
            <ShareActions excerpt={getRichTextExcerpt(scholar.biography)} path={path} title={scholar.name} />
          </div>
        </div>

        <section aria-labelledby="lineage-title">
          <h2 className="font-editorial text-headline-sm font-bold text-primary" id="lineage-title">Jalur sanad</h2>
          {generations.length || students.length ? (
            <ol className="mt-5">
              {generations.map((scholars, index) => (
                <Generation
                  key={index}
                  label={getGenerationLabel(generations.length - index)}
                  scholars={scholars}
                />
              ))}
              <li
                aria-current="true"
                className={`relative pl-8 ${students.length ? 'pb-8 before:absolute before:bottom-0 before:left-[0.4375rem] before:top-3 before:w-0.5 before:bg-primary/25' : ''}`}
              >
                <span aria-hidden="true" className="absolute left-0 top-1 size-4 rounded-full bg-secondary" />
                <p className="break-words font-label-md text-label-md font-bold text-on-surface">{scholar.name}</p>
              </li>
              {students.length ? <Generation isLast label="Murid" scholars={students} /> : null}
            </ol>
          ) : (
            <p className="mt-3 font-body-sm text-body-sm leading-6 text-text-body">
              Guru dan murid belum dicatat.
            </p>
          )}
        </section>
      </div>
    </article>
  )
}
