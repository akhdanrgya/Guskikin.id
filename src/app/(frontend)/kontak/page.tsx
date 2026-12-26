import { Mail, MessageCircle } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { StaticPage } from '@/components/shared/StaticPage'
import { createPageMetadata } from '@/lib/metadata'
import { siteContact } from '@/lib/site'

export const generateMetadata = (): Promise<Metadata> => createPageMetadata({
  description: 'Hubungi redaksi guskikin.id melalui email atau WhatsApp.',
  path: '/kontak',
  title: 'Kontak Redaksi',
})

const channels = [
  {
    description: 'Untuk koreksi, hak jawab, kiriman naskah, dan urusan data pribadi.',
    href: `mailto:${siteContact.email}`,
    icon: Mail,
    label: 'Email',
    value: siteContact.email,
  },
  {
    description: 'Untuk pertanyaan singkat dan informasi agenda.',
    href: siteContact.whatsapp.url,
    icon: MessageCircle,
    label: 'WhatsApp',
    value: siteContact.whatsapp.label,
  },
]

export default function ContactPage() {
  return (
    <StaticPage
      intro="Sampaikan pertanyaan, koreksi, atau kiriman naskah langsung kepada redaksi."
      title="Kontak"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {channels.map(({ description, href, icon: Icon, label, value }) => (
          <section className="rounded-2xl border border-border bg-white p-6" key={label}>
            <Icon aria-hidden="true" className="size-6 text-secondary" strokeWidth={1.8} />
            <h2 className="mt-4 font-editorial text-headline-sm font-bold text-primary">{label}</h2>
            <a
              className="mt-2 inline-block break-all font-body-lg text-body-lg font-bold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
              href={href}
              {...(href.startsWith('https') ? { rel: 'noreferrer', target: '_blank' } : {})}
            >
              {value}
            </a>
            <p className="mt-3 font-body-sm text-body-sm leading-6 text-text-body">{description}</p>
          </section>
        ))}
      </div>

      <section className="mt-5 rounded-2xl border border-border bg-white p-6">
        <h2 className="font-editorial text-headline-sm font-bold text-primary">Penanggung jawab</h2>
        <p className="mt-2 font-body-md text-body-md text-on-surface">{siteContact.responsiblePerson}</p>
        <Link
          className="mt-3 inline-flex font-label-sm text-label-sm font-bold text-primary hover:text-emerald-deep"
          href="/tentang"
        >
          Kenali redaksi
        </Link>
      </section>

      <section className="mt-5 rounded-2xl border border-border bg-white p-6">
        <h2 className="font-editorial text-headline-sm font-bold text-primary">Mengajukan koreksi</h2>
        <p className="mt-2 max-w-2xl font-body-md text-body-md leading-7 text-text-body">
          Kirim email berisi tautan halaman, bagian yang keliru, dan informasi yang benar beserta sumbernya.
          Alurnya dijelaskan di{' '}
          <Link className="font-bold text-primary underline underline-offset-4" href="/pedoman-media#koreksi">
            Pedoman Media
          </Link>
          .
        </p>
      </section>
    </StaticPage>
  )
}
