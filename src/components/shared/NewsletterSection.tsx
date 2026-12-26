import { Mail, Sparkles } from 'lucide-react'

import { SubscribeForm } from '@/components/shared/SubscribeForm'

export function NewsletterSection() {
  return (
    <section id="newsletter" aria-labelledby="newsletter-title" className="bg-cream-bg pb-space-3xl">
      <div className="mx-auto w-full max-w-container-max px-gutter-mobile sm:px-gutter-tablet lg:px-gutter-desktop">
        <div className="relative overflow-hidden rounded-lg bg-primary px-space-xl py-space-2xl text-primary-foreground shadow-[0_18px_45px_rgba(15,81,50,0.18)] sm:px-space-2xl lg:px-space-3xl">
          <Sparkles className="absolute -bottom-16 right-4 size-64 text-white/[0.08]" strokeWidth={1.2} aria-hidden="true" />
          <div className="relative max-w-4xl">
            <span className="inline-flex items-center gap-space-xs rounded-full bg-white/10 px-space-sm py-1 font-label-sm text-label-sm font-bold uppercase tracking-[0.1em] text-[#f5bd66]">
              <Mail className="size-3.5" aria-hidden="true" /> Pustaka Surel Santri
            </span>
            <h2 id="newsletter-title" className="mt-space-md font-headline-lg text-[clamp(2rem,4vw,3.2rem)] font-bold leading-tight tracking-[-0.025em]">
              Buletin Khazanah
            </h2>
            <p className="mt-space-sm max-w-2xl font-body-md text-body-md leading-7 text-white/75">
              Rangkuman khutbah, catatan halaqah, dan pilihan arsip lewat email. Edisi pertama sedang disiapkan
              redaksi, dan Anda dapat mendaftar dari sekarang.
            </p>
            <div className="mt-space-xl max-w-xl">
              <SubscribeForm source="beranda" tone="dark" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
