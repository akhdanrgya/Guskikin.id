import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { ContentListing } from '@/components/content/ContentListing'
import { isMedia } from '@/lib/articles'
import { getAuthorBySlug, getAuthorListing } from '@/lib/listings'
import { createArchiveMetadata, getContentPath } from '@/lib/metadata'
import { parsePage } from '@/lib/pagination'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string | string[] }>
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const author = await getAuthorBySlug((await params).slug)
  if (!author) return { title: 'Penulis tidak ditemukan | guskikin.id' }

  return createArchiveMetadata(
    {
      description: author.bio || `Tulisan ${author.name} di guskikin.id.`,
      path: getContentPath('penulis', author.slug),
      title: author.name,
    },
    searchParams,
  )
}

export default async function AuthorPage({ params, searchParams }: PageProps) {
  const author = await getAuthorBySlug((await params).slug)
  if (!author) notFound()

  const listing = await getAuthorListing(author.id, parsePage((await searchParams).page))
  const avatar = isMedia(author.avatar) ? author.avatar : null
  const avatarURL = avatar?.sizes?.avatar?.url || avatar?.url

  return (
    <ContentListing
      {...listing}
      label="Penulis"
      path={getContentPath('penulis', author.slug)}
      title={author.name}
      unit="tulisan"
    >
      <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-center">
        {avatarURL ? (
          <Image
            alt={avatar?.alt || `Foto ${author.name}`}
            className="size-28 shrink-0 rounded-full object-cover"
            height={112}
            src={avatarURL}
            width={112}
          />
        ) : null}
        <div>
          <h1 className="break-words font-editorial text-headline-xl-mobile font-bold leading-[1.1] text-primary">
            {author.name}
          </h1>
          {author.bio ? (
            <p className="mt-3 max-w-2xl font-body-md text-body-md leading-7 text-text-body">{author.bio}</p>
          ) : null}
        </div>
      </div>
    </ContentListing>
  )
}
