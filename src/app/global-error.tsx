'use client'

import './globals.css'

/** Last resort for errors in the layout itself, so it cannot use the site header or footer. */
export default function GlobalError({ retry }: { error: Error; retry: () => void }) {
  return (
    <html lang="id">
      <body className="grid min-h-screen place-items-center bg-cream-bg p-6 text-center text-on-surface">
        <title>Situs belum dapat dimuat | guskikin.id</title>
        <main className="max-w-md">
          <h1 className="text-3xl font-bold text-primary">Situs belum dapat dimuat</h1>
          <p className="mt-4 leading-7 text-text-body">
            Ada gangguan di sistem kami. Silakan coba lagi beberapa saat lagi.
          </p>
          <button
            className="mt-8 min-h-12 rounded-xl bg-primary px-6 font-bold text-white hover:bg-emerald-deep"
            onClick={() => retry()}
            type="button"
          >
            Coba lagi
          </button>
        </main>
      </body>
    </html>
  )
}
