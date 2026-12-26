import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { isAllowedLink, type SiteLink } from '@/lib/links'
import { siteDescription, siteTitle } from '@/lib/site'

export type ShareImage = { alt: string; height: number; url: string; width: number }

const defaultShareImage: ShareImage = {
  alt: 'guskikin.id, khazanah pemikiran dan dakwah K.H. Abdul Hakim Mahfudz',
  height: 630,
  url: '/images/og-default.png',
  width: 1200,
}

export const defaultNavigation: SiteLink[] = [
  { href: '/', label: 'Beranda' },
  { href: '/dawuh', label: 'Dawuh & Khazanah' },
  { href: '/agenda', label: 'Safari Dakwah' },
  { href: '/artikel', label: 'Artikel' },
  { href: '/berita', label: 'Berita' },
  { href: '/media', label: 'Galeri Multimedia' },
  { href: '/tentang', label: 'Tentang Redaksi' },
]

const defaultSectionLinks: SiteLink[] = [
  { href: '/dawuh', label: 'Dawuh & Tausiyah' },
  { href: '/artikel', label: 'Artikel & Opini' },
  { href: '/berita', label: 'Berita Terkini' },
  { href: '/khazanah', label: 'Arsip Keilmuan' },
]

const toLinks = (items?: { label?: string | null; url?: string | null }[] | null): SiteLink[] =>
  items?.flatMap(({ label, url }) =>
    label?.trim() && isAllowedLink(url) ? [{ href: url.trim(), label: label.trim() }] : [],
  ) ?? []

/** Settings decorate every page, so the built-in values are used while they cannot be read. */
const withFallback = async <T>(name: string, load: () => Promise<T>, fallback: T) => {
  try {
    return await load()
  } catch (error) {
    console.error(`Unable to load ${name}`, error)
    return fallback
  }
}

export const getSiteSettings = cache(() =>
  withFallback(
    'site settings',
    async () => {
      const payload = await getPayload({ config })
      const { description, ogImage, title } = await payload.findGlobal({
        slug: 'site-settings',
        depth: 1,
        overrideAccess: false,
      })
      const image = ogImage && typeof ogImage === 'object' && ogImage.url ? ogImage : null
      return {
        description: description?.trim() || siteDescription,
        shareImage: image
          ? { alt: image.alt, height: image.height ?? 630, url: image.url as string, width: image.width ?? 1200 }
          : defaultShareImage,
        title: title?.trim() || siteTitle,
      }
    },
    { description: siteDescription, shareImage: defaultShareImage, title: siteTitle },
  ),
)

export const getNavigation = cache(() =>
  withFallback(
    'navigation',
    async () => {
      const payload = await getPayload({ config })
      const { navItems } = await payload.findGlobal({ slug: 'header', depth: 1, overrideAccess: false })
      const links = toLinks(
        navItems?.map(({ link }) => ({
          label: link.label,
          url:
            link.type === 'internal'
              ? typeof link.reference === 'object' && link.reference
                ? `/${encodeURIComponent(link.reference.slug)}`
                : null
              : link.url,
        })),
      )
      return links.length ? links : defaultNavigation
    },
    defaultNavigation,
  ),
)

export const getFooterLinks = cache(() =>
  withFallback(
    'footer links',
    async () => {
      const payload = await getPayload({ config })
      const { rubrikLinks, tautanLembaga } = await payload.findGlobal({
        slug: 'footer',
        depth: 0,
        overrideAccess: false,
      })
      const sections = toLinks(rubrikLinks)
      return {
        institutions: toLinks(tautanLembaga),
        sections: sections.length ? sections : defaultSectionLinks,
      }
    },
    { institutions: [] as SiteLink[], sections: defaultSectionLinks },
  ),
)
