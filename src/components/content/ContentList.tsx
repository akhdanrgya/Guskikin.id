import { CalendarDays } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { contentTypes, type ContentCollection, type ContentItem } from '@/lib/content-items'

const typeColors: Record<ContentCollection, string> = {
  'community-posts': 'bg-teal-50 text-teal-800 ring-teal-200',
  dawuh: 'bg-sky-50 text-sky-800 ring-sky-200',
  events: 'bg-amber-50 text-amber-800 ring-amber-200',
  khazanah: 'bg-stone-100 text-stone-800 ring-stone-300',
  'media-contents': 'bg-violet-50 text-violet-800 ring-violet-200',
  news: 'bg-red-50 text-red-800 ring-red-200',
  posts: 'bg-emerald-50 text-primary ring-emerald-200',
}

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
  }).format(new Date(date))

/** Mixed list of articles, news, events and so on, for search, tag and author pages. */
export function ContentList({ items }: { items: ContentItem[] }) {
  return (
    <ul className="divide-y divide-border rounded-2xl border border-border bg-white">
      {items.map((item) => (
        <li className="flex items-start gap-5 p-5 sm:p-6" key={`${item.collection}-${item.id}`}>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`rounded-full px-3 py-1 font-label-sm text-label-sm font-bold ring-1 ring-inset ${typeColors[item.collection]}`}
              >
                {contentTypes[item.collection].label}
              </span>
              {item.date ? (
                <time
                  className="inline-flex items-center gap-1.5 font-caption text-caption text-text-body"
                  dateTime={item.date}
                >
                  <CalendarDays aria-hidden="true" className="size-3.5" /> {formatDate(item.date)}
                </time>
              ) : null}
            </div>
            <h3 className="mt-3 line-clamp-3 break-words font-editorial text-headline-sm font-bold leading-snug text-text-headline">
              <Link className="transition-colors hover:text-primary" href={item.href}>
                {item.title}
              </Link>
            </h3>
            {item.excerpt ? (
              <p className="mt-2 line-clamp-3 break-words font-body-sm text-body-sm leading-6 text-text-body">
                {item.excerpt}
              </p>
            ) : null}
          </div>
          {item.imageURL ? (
            <div className="relative hidden aspect-[4/3] w-40 shrink-0 overflow-hidden rounded-xl bg-surface-container-low sm:block">
              <Image alt="" className="object-cover" fill sizes="160px" src={item.imageURL} />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
