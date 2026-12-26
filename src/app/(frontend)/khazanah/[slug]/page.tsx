import { RichText } from '@payloadcms/richtext-lexical/react'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { RelatedContentSection } from '@/components/shared/RelatedContentSection'
import { ShareActions } from '@/components/shared/ShareActions'
import {
  getKhazanahBySlug,
  getRelatedKhazanah,
  isKhazanahTopic,
  khazanahTypeLabels,
} from '@/lib/khazanah'
import { createPageMetadata, getContentPath } from '@/lib/metadata'
import { getRichTextExcerpt } from '@/lib/rich-text'

export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const record = await getKhazanahBySlug(slug)
  if (!record) return { title: 'Naskah tidak ditemukan | guskikin.id' }

  return createPageMetadata({
    article: { modifiedTime: record.updatedAt, publishedTime: record.createdAt },
    description: getRichTextExcerpt(record.content, 155),
    path: getContentPath('khazanah', record.slug),
    title: record.title,
  })
}

export default async function KhazanahDetailPage({ params }: PageProps) {
  const { slug } = await params
  const record = await getKhazanahBySlug(slug)
  if (!record) notFound()

  const topic = isKhazanahTopic(record.topic) ? record.topic : null
  const excerpt = getRichTextExcerpt(record.content)
  const typeLabel = khazanahTypeLabels[record.type]
  const related = await getRelatedKhazanah(record)
  const details = [
    { href: `/khazanah?jenis=${record.type}`, label: 'Jenis', value: typeLabel },
    topic ? { href: `/khazanah?topik=${encodeURIComponent(topic.slug)}`, label: 'Topik', value: topic.title } : null,
    record.year ? { href: `/khazanah?tahun=${record.year}`, label: 'Tahun', value: String(record.year) } : null,
    record.source ? { href: null, label: 'Sumber', value: record.source } : null,
  ].filter((item) => item !== null)

  return (
    <article className="bg-cream-bg">
      <header className="border-b border-border bg-white">
        <div className="mx-auto max-w-5xl px-gutter-mobile py-10 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-14">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-label-sm text-label-sm text-text-body"
          >
            <Link className="hover:text-primary" href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <Link className="hover:text-primary" href="/khazanah">Khazanah Pemikiran</Link>
            <span aria-hidden="true">/</span>
            <span className="font-bold text-primary">{typeLabel}</span>
          </nav>
          <h1 className="mt-7 max-w-4xl break-words font-editorial text-headline-xl-mobile font-bold leading-[1.1] text-primary lg:text-headline-xl">
            {record.title}
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-gutter-mobile py-10 sm:px-gutter-tablet lg:px-gutter-desktop lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,46rem)_16rem] lg:items-start lg:justify-between">
          {record.content && excerpt ? (
            <RichText
              className="article-prose min-w-0 rounded-2xl border border-border bg-white px-6 py-8 shadow-[0_10px_35px_rgba(15,81,50,0.045)] sm:px-10 sm:py-11"
              data={record.content}
            />
          ) : (
            <p className="rounded-2xl border border-dashed border-primary/25 bg-white px-6 py-12 text-center font-body-md text-body-md text-text-body">
              Isi naskah ini belum tersedia.
            </p>
          )}

          <aside className="rounded-2xl border border-border bg-white p-5 lg:sticky lg:top-36">
            <h2 className="font-editorial text-headline-sm font-bold text-primary">Tentang naskah</h2>
            <dl className="mt-4 space-y-4">
              {details.map((item) => (
                <div key={item.label}>
                  <dt className="font-caption text-caption text-text-body">{item.label}</dt>
                  <dd className="mt-0.5 break-words font-body-sm text-body-sm font-semibold text-on-surface">
                    {item.href ? (
                      <Link className="text-primary hover:text-emerald-deep" href={item.href}>{item.value}</Link>
                    ) : item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <div className="mt-8">
          <ShareActions excerpt={excerpt} path={`/khazanah/${record.slug}`} title={record.title} />
        </div>

        <RelatedContentSection
          archiveHref="/khazanah"
          archiveLabel="Lihat semua khazanah"
          items={related.map((item) => ({
            date: item.year ? String(item.year) : null,
            description: getRichTextExcerpt(item.content, 120),
            eyebrow: khazanahTypeLabels[item.type],
            href: `/khazanah/${item.slug}`,
            title: item.title,
          }))}
          title="Khazanah Terkait"
        />

        <Link
          className="mt-8 inline-flex items-center gap-2 font-label-sm text-label-sm font-bold text-primary hover:text-emerald-deep"
          href="/khazanah"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Kembali ke khazanah
        </Link>
      </div>
    </article>
  )
}
