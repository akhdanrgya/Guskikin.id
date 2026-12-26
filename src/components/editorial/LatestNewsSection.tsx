import { Clock3, Newspaper } from 'lucide-react'
import Link from 'next/link'

import { AuthorProfile } from '@/components/authors/AuthorProfile'
import { HomepageSectionEmptyState } from '@/components/shared/HomepageSectionEmptyState'
import { SectionHeading } from '@/components/shared/SectionHeading'
import { getNewsAuthors, getNewsCategory } from '@/lib/news'
import { getReadingTime } from '@/lib/reading-time'
import type { News } from '@/payload-types'

export function LatestNewsSection({ stories }: { stories: News[] }) {
  if (!stories.length) {
    return (
      <HomepageSectionEmptyState
        description="Redaksi sedang menyiapkan kabar terbaru dan informasi resmi untuk ditampilkan di sini."
        eyebrow="Ruang Kabar"
        icon={Newspaper}
        title="Redaksi sedang menyiapkan berita"
        titleId="latest-news-empty-title"
      />
    )
  }

  const [featuredStory, ...compactStories] = stories
  const categories = new Map(
    stories.flatMap((story) => {
      const category = getNewsCategory(story)
      return category ? [[category.slug, category.title] as const] : []
    }),
  )

  return (
    <section aria-labelledby="latest-news-title" className="bg-surface-container-lowest py-space-3xl">
      <div className="mx-auto w-full max-w-container-max px-gutter-mobile sm:px-gutter-tablet lg:px-gutter-desktop">
        <SectionHeading
          eyebrow="Warta & Perspektif"
          title="Berita Terbaru"
          titleId="latest-news-title"
          description="Kabar resmi, catatan kebangsaan, dan percakapan keilmuan yang disajikan dengan konteks yang jernih."
          href="/berita"
          linkLabel="Lihat semua berita"
          icon={Newspaper}
        />

        {categories.size ? (
          <nav aria-label="Kategori berita" className="mb-space-lg flex gap-space-xs overflow-x-auto pb-space-xs">
            {[...categories].map(([slug, title]) => (
              <Link
                className="shrink-0 rounded-full border border-border bg-cream-bg px-space-md py-space-xs font-label-sm text-label-sm font-bold text-text-body transition-colors hover:border-primary/30 hover:text-primary"
                href={`/berita?kategori=${encodeURIComponent(slug)}`}
                key={slug}
              >
                {title}
              </Link>
            ))}
          </nav>
        ) : null}

        <div className="grid gap-space-xl lg:grid-cols-12">
          <article
            className={`relative overflow-hidden rounded-lg bg-primary p-space-xl text-primary-foreground lg:p-space-2xl ${
              compactStories.length ? 'lg:col-span-5' : 'lg:col-span-8 lg:col-start-3'
            }`}
          >
            <span className="absolute -right-2 -top-10 select-none font-headline-lg text-[10rem] font-bold leading-none text-white/5" aria-hidden="true">
              01
            </span>
            <div className="relative flex min-h-80 flex-col justify-between">
              <div>
                <span className="inline-flex rounded-full bg-white/10 px-space-sm py-1 font-label-sm text-label-sm font-bold uppercase tracking-[0.1em] text-[#f5bd66]">
                  {getNewsCategory(featuredStory)?.title || 'Berita'}
                </span>
                <Link href={`/berita/${featuredStory.slug}`} className="mt-space-lg block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-primary">
                  <h3 className="max-w-[18ch] font-headline-lg text-[clamp(1.75rem,3.3vw,2.7rem)] font-bold leading-[1.12] tracking-[-0.02em] transition-colors hover:text-[#f5bd66]">
                    {featuredStory.title}
                  </h3>
                </Link>
                <p className="mt-space-md max-w-[52ch] font-body-md text-body-md leading-7 text-white/70">
                  {featuredStory.excerpt}
                </p>
                <AuthorProfile
                  author={getNewsAuthors(featuredStory)[0]}
                  className="mt-space-md rounded-lg border border-white/15 bg-white/10 px-3 py-2.5"
                  compact
                  tone="inverse"
                />
              </div>
              <span className="mt-space-xl inline-flex items-center gap-space-xs font-label-sm text-label-sm text-white/65">
                <Clock3 className="size-4" aria-hidden="true" />
                {getReadingTime(featuredStory)} menit baca
              </span>
            </div>
          </article>

          {compactStories.length ? (
            <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-cream-bg lg:col-span-7">
            {compactStories.map((story, index) => (
              <article key={story.id} className="group grid gap-space-md p-space-lg sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:p-space-xl">
                <span className="font-headline-md text-headline-md font-bold text-secondary/35 group-hover:text-secondary" aria-hidden="true">
                  {String(index + 2).padStart(2, '0')}
                </span>
                <div>
                  <span className="font-label-sm text-label-sm font-bold uppercase tracking-[0.1em] text-primary">
                  {getNewsCategory(story)?.title || 'Berita'}
                  </span>
                  <Link href={`/berita/${story.slug}`} className="mt-1 block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4">
                    <h3 className="font-headline-sm text-[1.25rem] font-semibold leading-snug text-text-headline transition-colors group-hover:text-primary sm:text-[1.45rem]">
                      {story.title}
                    </h3>
                  </Link>
                  <p className="mt-space-xs font-body-sm text-body-sm leading-5 text-text-body">{story.excerpt}</p>
                  <AuthorProfile author={getNewsAuthors(story)[0]} className="mt-3" compact />
                </div>
                <span className="inline-flex items-center gap-1 self-start font-label-sm text-label-sm text-text-body sm:justify-self-end">
                  <Clock3 className="size-3.5" aria-hidden="true" />
                  {getReadingTime(story)} menit baca
                </span>
              </article>
            ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
