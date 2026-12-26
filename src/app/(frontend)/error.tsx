'use client'

import { CloudOff, RotateCw } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useTransition } from 'react'

type ErrorPageProps = {
  error: Error & { digest?: string }
  retry: () => void
}

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  const [isRetrying, startRetry] = useTransition()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="bg-cream-bg">
      <title>Halaman belum dapat dimuat | guskikin.id</title>
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-gutter-mobile py-16 text-center sm:px-gutter-tablet">
        <CloudOff aria-hidden="true" className="size-10 text-secondary" />
        <h1 className="mt-6 font-editorial text-headline-xl-mobile font-bold leading-tight text-primary">
          Halaman belum dapat dimuat
        </h1>
        <p className="mt-4 font-body-md text-body-md leading-7 text-text-body">
          Ada gangguan di sistem kami, bukan di perangkat Anda. Coba muat ulang, atau kembali beberapa saat lagi.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-6 font-label-sm text-label-sm font-bold text-white hover:bg-emerald-deep disabled:opacity-70"
            disabled={isRetrying}
            onClick={() => startRetry(() => retry())}
            type="button"
          >
            <RotateCw aria-hidden="true" className={`size-4 ${isRetrying ? 'motion-safe:animate-spin' : ''}`} />
            {isRetrying ? 'Memuat ulang…' : 'Coba lagi'}
          </button>
          <Link
            className="inline-flex min-h-12 items-center rounded-xl border border-border bg-white px-6 font-label-sm text-label-sm font-bold text-on-surface hover:border-primary/30 hover:text-primary"
            href="/"
          >
            Ke beranda
          </Link>
        </div>
        {error.digest ? (
          <p className="mt-8 font-caption text-caption text-text-body">Kode gangguan: {error.digest}</p>
        ) : null}
      </div>
    </div>
  )
}
