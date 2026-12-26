import { getPublicationDate, getContentPath } from '@/lib/metadata'
import { absoluteURL, siteContact, siteDescription, siteName, siteURL } from '@/lib/site'
import type { Author, News, Post } from '@/payload-types'

const SCHEMA = 'https://schema.org'
const ORGANIZATION_ID = `${siteURL}/#organization`

const organization = {
  '@id': ORGANIZATION_ID,
  '@type': 'Organization',
  email: siteContact.email,
  logo: { '@type': 'ImageObject', url: absoluteURL('/logo/GUSKIKIN.png') },
  name: siteName,
  url: siteURL,
}

export const createSiteData = () => ({
  '@context': SCHEMA,
  '@graph': [
    organization,
    {
      '@id': `${siteURL}/#website`,
      '@type': 'WebSite',
      description: siteDescription,
      inLanguage: 'id-ID',
      name: siteName,
      publisher: { '@id': ORGANIZATION_ID },
      url: siteURL,
    },
  ],
})

export const createBreadcrumbData = (items: { name: string; path: string }[]) => ({
  '@context': SCHEMA,
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Beranda', path: '/' }, ...items].map(({ name, path }, index) => ({
    '@type': 'ListItem',
    item: absoluteURL(path),
    name,
    position: index + 1,
  })),
})

export const createArticleData = ({
  authors,
  image,
  record,
  section,
  type,
}: {
  authors: Author[]
  image?: string | null
  record: News | Post
  section: string
  type: 'Article' | 'NewsArticle'
}) => {
  const url = absoluteURL(getContentPath(section, record.slug))
  return {
    '@context': SCHEMA,
    '@type': type,
    author: authors.length
      ? authors.map((author) => ({
          '@type': 'Person',
          name: author.name,
          url: absoluteURL(getContentPath('penulis', author.slug)),
        }))
      : { '@id': ORGANIZATION_ID, '@type': 'Organization', name: siteName, url: siteURL },
    dateModified: record.updatedAt,
    datePublished: getPublicationDate(record),
    description: record.excerpt || undefined,
    headline: record.title,
    image: image ? [absoluteURL(image)] : undefined,
    inLanguage: 'id-ID',
    mainEntityOfPage: url,
    publisher: organization,
    url,
  }
}
