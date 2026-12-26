import Image from 'next/image'

import type { Media, Post } from '@/payload-types'
import { getMediaURL, isMedia } from '@/lib/articles'
import { FALLBACK_IMAGE } from '@/lib/site'

export const ArticleImage = ({
  className = '',
  fallback = false,
  image,
  priority = false,
  sizes,
}: {
  className?: string
  fallback?: boolean
  image: Post['featuredImage']
  priority?: boolean
  sizes: string
}) => {
  const media = isMedia(image) ? (image as Media) : null
  const src = getMediaURL(image, fallback ? 'feature' : 'card') || (fallback ? FALLBACK_IMAGE : null)

  if (!src) return null

  return (
    <Image
      alt={media?.alt ?? ''}
      className={`object-cover ${className}`}
      fill
      priority={priority}
      sizes={sizes}
      src={src}
    />
  )
}
