import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { reservedPageSlugs } from '@/lib/site'
import { decodeSlug } from '@/lib/slug'

/** Pages written in the admin panel. Fixed routes always win over a page with the same address. */
export const getPageBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'pages',
    depth: 1,
    limit: 1,
    overrideAccess: false,
    pagination: false,
    where: { slug: { equals: decodeSlug(slug) } },
  })
  return docs[0] ?? null
})

export const getPageLinks = async () => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'pages',
    depth: 0,
    overrideAccess: false,
    pagination: false,
    select: { slug: true, updatedAt: true },
  })
  const reserved: readonly string[] = reservedPageSlugs
  return docs.filter(({ slug }) => !reserved.includes(slug))
}
