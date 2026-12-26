import Image from 'next/image'

import { getMediaAssetURL, isMediaAsset } from '@/lib/media'
import { FALLBACK_IMAGE } from '@/lib/site'
import type { MediaContent } from '@/payload-types'

export function MediaCover({ record, fallback = false, priority = false, sizes }: { record: MediaContent; fallback?: boolean; priority?: boolean; sizes: string }) {
  const media = isMediaAsset(record.thumbnail) ? record.thumbnail : null
  const src = getMediaAssetURL(record.thumbnail, fallback ? 'feature' : 'card') || (fallback ? FALLBACK_IMAGE : null)
  if (!src) return null
  return <Image alt={media?.alt ?? ''} className="object-cover" fill priority={priority} sizes={sizes} src={src} />
}
