import { ArrowRight, BookOpenText } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export type RelatedContentItem = {
  date?: string | null
  description?: string | null
  eyebrow: string
  href: string
  imageAlt?: string | null
  imageURL?: string | null
  title: string
}

export const RelatedContentSection = ({
  archiveHref,
  archiveLabel,
  items,
  title,
}: {
  archiveHref: string
  archiveLabel: string
  items: RelatedContentItem[]
  title: string
}) => {
  if (!items.length) return null

  return (
    <section aria-labelledby="related-content-title" className="mt-12 border-t border-border pt-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-label-sm text-label-sm font-bold uppercase tracking-[0.12em] text-secondary">
            Lanjutkan membaca
          </p>
          <h2 className="mt-1 font-editorial text-headline-md font-bold text-text-headline" id="related-content-title">
            {title}
          </h2>
        </div>
        <Link className="inline-flex items-center gap-2 font-label-sm text-label-sm font-bold text-primary hover:text-emerald-deep" href={archiveHref}>
          {archiveLabel} <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {items.map((item) => (
          <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_16px_34px_rgba(15,81,50,0.08)]" key={item.href}>
            <Link className="relative block aspect-[16/9] overflow-hidden bg-surface-container-low" href={item.href} tabIndex={-1}>
              {item.imageURL ? (
                <Image
                  alt={item.imageAlt || item.title}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  src={item.imageURL}
                />
              ) : (
                <span className="grid size-full place-items-center bg-[linear-gradient(135deg,#edf6f1,#f8f2e7)] text-primary/35">
                  <BookOpenText aria-hidden="true" className="size-10" />
                </span>
              )}
            </Link>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-caption text-caption">
                <span className="font-bold uppercase tracking-wide text-secondary">{item.eyebrow}</span>
                {item.date ? <><span aria-hidden="true" className="text-border">•</span><span className="text-text-body">{item.date}</span></> : null}
              </div>
              <h3 className="mt-3 font-editorial text-headline-sm font-bold leading-snug text-text-headline">
                <Link className="transition-colors hover:text-primary" href={item.href}>{item.title}</Link>
              </h3>
              {item.description ? <p className="mt-3 line-clamp-2 font-body-sm text-body-sm leading-6 text-text-body">{item.description}</p> : null}
              <Link className="mt-auto inline-flex items-center gap-1.5 pt-5 font-label-sm text-label-sm font-bold text-primary" href={item.href}>
                Lihat selengkapnya <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
