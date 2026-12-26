import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { StaticPage, StaticProse } from '@/components/shared/StaticPage'
import { createPageMetadata } from '@/lib/metadata'
import { getPageBySlug } from '@/lib/pages'
import { getRichTextExcerpt } from '@/lib/rich-text'

export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ path: string[] }> }

/**
 * Catches every address without a route of its own. That keeps the site's 404 page in place for
 * unknown addresses and serves the pages that editors create in the admin panel.
 */
const getPage = cache(async (params: PageProps['params']) => {
  const { path } = await params
  // Bots probe for files such as /wp-login.php; those never need a database query.
  return path.length === 1 && !path[0].includes('.') ? getPageBySlug(path[0]) : null
})

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = await getPage(params)
  if (!page) return { title: 'Halaman tidak ditemukan | guskikin.id' }

  return createPageMetadata({
    description: getRichTextExcerpt(page.content, 160),
    path: `/${encodeURIComponent(page.slug)}`,
    title: page.title,
  })
}

export default async function EditorialPage({ params }: PageProps) {
  const page = await getPage(params)
  if (!page) notFound()

  return (
    <StaticPage title={page.title}>
      {page.content ? (
        <StaticProse>
          <RichText data={page.content} />
        </StaticProse>
      ) : (
        <p className="font-body-md text-body-md text-text-body">Isi halaman ini belum tersedia.</p>
      )}
    </StaticPage>
  )
}
