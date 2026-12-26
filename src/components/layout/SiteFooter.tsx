import Link from 'next/link'

import type { SiteLink } from '@/lib/links'
import { getFooterLinks } from '@/lib/settings'

const exploreLinks: SiteLink[] = [
  { href: '/agenda', label: 'Safari Dakwah' },
  { href: '/media', label: 'Video & Audio' },
  { href: '/komunitas', label: 'Komunitas' },
]

const LinkColumn = ({ links, title }: { links: SiteLink[]; title: string }) => (
  <div className="flex flex-col gap-space-sm lg:col-span-2">
    <span className="font-headline-sm text-headline-sm font-bold text-primary">{title}</span>
    <div className="flex flex-col gap-space-xs font-body-sm text-body-sm text-text-body">
      {links.map(({ href, label }) => (
        <Link className="transition-colors hover:text-primary" href={href} key={`${href} ${label}`}>
          {label}
        </Link>
      ))}
    </div>
  </div>
)

export const SiteFooter = async () => {
  const { institutions, sections } = await getFooterLinks()
  // Twelve columns: the outer blocks give up one each when the institution links are filled in.
  const outerColumn = institutions.length ? 'lg:col-span-3' : 'lg:col-span-4'
  const currentYear = new Date().getFullYear()

  return (
    <footer className="w-full border-t border-border bg-surface-container-lowest">
      <div className="mx-auto max-w-container-max px-gutter-mobile py-space-3xl sm:px-gutter-tablet lg:px-gutter-desktop">
        <div className="grid grid-cols-1 gap-space-2xl md:grid-cols-2 lg:grid-cols-12">
          <div className={`flex flex-col gap-space-md ${outerColumn}`}>
            <span className="font-headline-md text-headline-md font-bold text-primary">guskikin.id</span>
            <p className="max-w-sm font-body-md text-body-md leading-7 text-text-body">
              Portal khazanah pemikiran, gagasan kebangsaan, dan rekam jejak dakwah K.H. Abdul Hakim Mahfudz.
            </p>
          </div>

          <LinkColumn links={sections} title="Rubrik Khazanah" />
          <LinkColumn links={exploreLinks} title="Jelajahi" />
          {institutions.length ? <LinkColumn links={institutions} title="Tautan Lembaga" /> : null}

          <div className={`flex flex-col gap-space-md ${outerColumn}`}>
            <div className="rounded-lg bg-cream-bg p-space-lg">
              <span className="mb-space-xs block font-headline-sm text-headline-sm font-bold text-primary">Identitas Editorial</span>
              <p className="font-body-sm text-body-sm leading-6 text-text-body">
                Kenali tim redaksi, cara kami memverifikasi informasi, dan cara mengajukan koreksi.
              </p>
              <Link href="/tentang" className="mt-space-md inline-flex font-label-sm text-label-sm font-bold text-secondary hover:text-accent-gold-dark">
                Tentang redaksi
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-space-2xl flex flex-col gap-space-md border-t border-border pt-space-lg font-caption text-caption text-text-body md:flex-row md:items-center md:justify-between">
          <p>© {currentYear} guskikin.id — Seluruh hak cipta dilindungi.</p>
          <div className="flex flex-wrap gap-space-md">
            <Link href="/pedoman-media" className="hover:text-primary">Pedoman media</Link>
            <Link href="/kebijakan-privasi" className="hover:text-primary">Kebijakan privasi</Link>
            <Link href="/kontak" className="hover:text-primary">Kontak</Link>
            <a href="/rss.xml" className="hover:text-primary">RSS</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
