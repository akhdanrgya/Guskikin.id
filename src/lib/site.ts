const PRODUCTION_URL = 'https://www.guskikin.id'

/** Uses NEXT_PUBLIC_SITE_URL only when it is a public https address, so localhost never leaks into canonical URLs. */
const getSiteURL = () => {
  const configured = process.env.NEXT_PUBLIC_SITE_URL
  if (configured && URL.canParse(configured)) {
    const url = new URL(configured)
    if (url.protocol === 'https:') return url.origin
  }
  return PRODUCTION_URL
}

export const siteURL = getSiteURL()
export const siteName = 'guskikin.id'
export const siteTitle = 'guskikin.id — Khazanah Pemikiran & Dakwah'
export const siteDescription =
  'Portal resmi khazanah pemikiran, gagasan kebangsaan, dan rekam jejak dakwah K.H. Abdul Hakim Mahfudz.'

const analyticsID = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? ''
export const googleAnalyticsID = /^G-[A-Z0-9]+$/.test(analyticsID) ? analyticsID : null

/** Decorative pattern for content without a picture. */
export const FALLBACK_IMAGE = '/images/cadangan.webp'

export const absoluteURL = (path: string) => new URL(path, siteURL).toString()

export const siteContact = {
  email: 'redaksi@guskikin.id',
  responsiblePerson: 'Dr. (cand.) Much. Syahril Mubarok, M.Hum.',
  whatsapp: {
    label: '0851 9553 1926',
    url: 'https://wa.me/6285195531926',
  },
} as const

/** First segments that belong to fixed routes, so a page from the admin panel cannot use them. */
export const reservedPageSlugs = [
  'admin',
  'agenda',
  'api',
  'artikel',
  'berita',
  'cari',
  'dawuh',
  'kebijakan-privasi',
  'khazanah',
  'komunitas',
  'kontak',
  'media',
  'pedoman-media',
  'penulis',
  'tag',
  'tentang',
] as const
