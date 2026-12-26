import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ContentListing } from '@/components/content/ContentListing'
import { getTagBySlug, getTagListing } from '@/lib/listings'
import { createArchiveMetadata, getContentPath } from '@/lib/metadata'
import { parsePage } from '@/lib/pagination'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string | string[] }>
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const tag = await getTagBySlug((await params).slug)
  if (!tag) return { title: 'Tag tidak ditemukan | guskikin.id' }

  return createArchiveMetadata(
    {
      description: `Artikel, berita, dan media tentang ${tag.title} di guskikin.id.`,
      path: getContentPath('tag', tag.slug),
      title: `Tag ${tag.title}`,
    },
    searchParams,
  )
}

export default async function TagPage({ params, searchParams }: PageProps) {
  const tag = await getTagBySlug((await params).slug)
  if (!tag) notFound()

  const listing = await getTagListing(tag.id, parsePage((await searchParams).page))
  return (
    <ContentListing
      {...listing}
      label="Tag"
      path={getContentPath('tag', tag.slug)}
      title={tag.title}
      unit="tulisan dan tayangan"
    />
  )
}
