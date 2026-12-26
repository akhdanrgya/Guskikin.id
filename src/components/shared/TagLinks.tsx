import Link from 'next/link'

import { getContentPath } from '@/lib/metadata'
import type { Tag } from '@/payload-types'

export function TagLinks({ tags }: { tags: Tag[] }) {
  if (!tags.length) return null

  return (
    <ul aria-label="Tag" className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag.id}>
          <Link
            className="inline-block rounded-full border border-border bg-surface-muted px-3 py-1.5 font-caption text-caption font-semibold text-text-body transition-colors hover:border-primary/30 hover:text-primary"
            href={getContentPath('tag', tag.slug)}
          >
            #{tag.title.replaceAll(' ', '')}
          </Link>
        </li>
      ))}
    </ul>
  )
}
