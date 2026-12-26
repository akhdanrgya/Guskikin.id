import type { MetadataRoute } from 'next'

import { absoluteURL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      // Uploaded images are served from /api/media, so crawlers still need that path.
      allow: ['/', '/api/media/'],
      disallow: ['/admin', '/api/'],
      userAgent: '*',
    },
    sitemap: [absoluteURL('/sitemap.xml'), absoluteURL('/news-sitemap.xml')],
  }
}
