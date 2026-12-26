import { RichText } from '@payloadcms/richtext-lexical/react'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { RelatedContentSection } from '@/components/shared/RelatedContentSection'
import { ShareActions } from '@/components/shared/ShareActions'
import {
  communityTypeLabels,
  getCommunityImage,
  getCommunityPostBySlug,
  getRelatedCommunityPosts,
} from '@/lib/community'
import { createPageMetadata, getContentPath } from '@/lib/metadata'
import { getRichTextExcerpt } from '@/lib/rich-text'

export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const record = await getCommunityPostBySlug(slug)
  if (!record) return { title: 'Komunitas tidak ditemukan | guskikin.id' }

  return createPageMetadata({
    article: { modifiedTime: record.updatedAt, publishedTime: record.createdAt },
    description: getRichTextExcerpt(record.content, 155),
    image: getCommunityImage(record.image, 'feature')?.src,
    path: getContentPath('komunitas', record.slug),
    title: record.title,
  })
}

export default async function CommunityDetailPage({ params }: PageProps) {
  const { slug } = await params
  const record = await getCommunityPostBySlug(slug)
  if (!record) notFound()

  const excerpt = getRichTextExcerpt(record.content)
  const image = getCommunityImage(record.image, 'feature')
  const typeLabel = communityTypeLabels[record.type]
  const related = await getRelatedCommunityPosts(record)

  return (
    <article className="bg-cream-bg">
      <header className="border-b border-border bg-white">
        <div className="mx-auto max-w-4xl px-gutter-mobile py-10 sm:px-gutter-tablet lg:py-14">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-label-sm text-label-sm text-text-body"
          >
            <Link className="hover:text-primary" href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <Link className="hover:text-primary" href="/komunitas">Komunitas</Link>
            <span aria-hidden="true">/</span>
            <Link className="font-bold text-primary" href={`/komunitas?jenis=${record.type}`}>{typeLabel}</Link>
          </nav>
          <h1 className="mt-7 break-words font-editorial text-headline-xl-mobile font-bold leading-[1.1] text-primary lg:text-headline-xl">
            {record.title}
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-gutter-mobile py-10 sm:px-gutter-tablet lg:py-14">
        {image ? (
          <figure className="mb-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-surface-container-low">
              <Image
                alt={image.alt}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 896px) 100vw, 848px"
                src={image.src}
              />
            </div>
            {image.caption ? (
              <figcaption className="mt-3 font-caption text-caption text-text-body">{image.caption}</figcaption>
            ) : null}
          </figure>
        ) : null}

        {record.content && excerpt ? (
          <RichText
            className="article-prose rounded-2xl border border-border bg-white px-6 py-8 shadow-[0_10px_35px_rgba(15,81,50,0.045)] sm:px-10 sm:py-11"
            data={record.content}
          />
        ) : (
          <p className="rounded-2xl border border-dashed border-primary/25 bg-white px-6 py-12 text-center font-body-md text-body-md text-text-body">
            Cerita komunitas ini belum tersedia.
          </p>
        )}

        <div className="mt-8">
          <ShareActions excerpt={excerpt} path={`/komunitas/${record.slug}`} title={record.title} />
        </div>

        <RelatedContentSection
          archiveHref="/komunitas"
          archiveLabel="Lihat semua komunitas"
          items={related.map((item) => {
            const relatedImage = getCommunityImage(item.image)
            return {
              description: getRichTextExcerpt(item.content, 120),
              eyebrow: communityTypeLabels[item.type],
              href: `/komunitas/${item.slug}`,
              imageAlt: relatedImage?.alt,
              imageURL: relatedImage?.src,
              title: item.title,
            }
          })}
          title="Komunitas Terkait"
        />

        <Link
          className="mt-8 inline-flex items-center gap-2 font-label-sm text-label-sm font-bold text-primary hover:text-emerald-deep"
          href="/komunitas"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Kembali ke komunitas
        </Link>
      </div>
    </article>
  )
}
