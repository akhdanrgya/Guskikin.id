import Link from 'next/link'
import type { ReactNode } from 'react'

type StaticPageProps = {
  children: ReactNode
  intro?: string
  title: string
  updatedAt?: { iso: string; label: string }
}

export function StaticPage({ children, intro, title, updatedAt }: StaticPageProps) {
  return (
    <div className="bg-cream-bg">
      <header className="border-b border-border bg-white">
        <div className="mx-auto max-w-4xl px-gutter-mobile py-10 sm:px-gutter-tablet lg:py-14">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-label-sm text-label-sm text-text-body"
          >
            <Link className="hover:text-primary" href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span className="font-bold text-primary">{title}</span>
          </nav>
          <h1 className="mt-7 font-editorial text-headline-xl-mobile font-bold leading-[1.1] text-primary lg:text-headline-xl">
            {title}
          </h1>
          {intro ? (
            <p className="mt-4 max-w-2xl font-body-lg text-body-lg leading-8 text-text-body">{intro}</p>
          ) : null}
          {updatedAt ? (
            <p className="mt-4 font-caption text-caption text-text-body">
              Diperbarui <time dateTime={updatedAt.iso}>{updatedAt.label}</time>
            </p>
          ) : null}
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-gutter-mobile py-10 sm:px-gutter-tablet lg:py-14">
        {children}
      </div>
    </div>
  )
}

/** Long-form text such as policies. Headings with an id stay clear of the sticky site header. */
export function StaticProse({ children }: { children: ReactNode }) {
  return (
    <div className="article-prose rounded-2xl border border-border bg-white px-6 py-8 [&_h2:first-child]:mt-0 [&_h2]:scroll-mt-40 [&_li+li]:mt-2 sm:px-10 sm:py-11">
      {children}
    </div>
  )
}
