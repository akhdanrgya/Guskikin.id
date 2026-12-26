'use client'

import { Check } from 'lucide-react'
import Link from 'next/link'
import { useActionState, useId } from 'react'

import { subscribe, type SubscribeState } from '@/actions/subscribe'

const initialState: SubscribeState = { message: '', status: 'idle' }

export function SubscribeForm({ source, tone = 'light' }: { source: 'artikel' | 'beranda'; tone?: 'dark' | 'light' }) {
  const [state, action, isPending] = useActionState(subscribe, initialState)
  const messageID = useId()
  const isDark = tone === 'dark'
  const mutedClass = isDark ? 'text-white/70' : 'text-text-body'

  if (state.status === 'success') {
    return (
      <p className={`flex items-start gap-2 font-body-md text-body-md leading-7 ${isDark ? 'text-white' : 'text-on-surface'}`} role="status">
        <Check aria-hidden="true" className="mt-1 size-5 shrink-0" /> {state.message}
      </p>
    )
  }

  return (
    <form action={action}>
      <div className={isDark ? 'flex flex-col gap-3 sm:flex-row' : 'flex flex-col gap-3'}>
        <input
          aria-describedby={state.message ? messageID : undefined}
          aria-invalid={state.status === 'error'}
          aria-label="Alamat email"
          autoComplete="email"
          className="min-h-12 w-full rounded-xl border border-border bg-white px-4 font-body-md text-body-md text-on-surface outline-none placeholder:text-text-body/70 focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/40"
          defaultValue={state.email}
          key={state.email}
          maxLength={254}
          name="email"
          placeholder="nama@email.com"
          required
          type="email"
        />
        <button
          className={`min-h-12 shrink-0 rounded-xl px-6 font-label-md text-label-md font-bold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 disabled:opacity-70 ${isDark ? 'bg-secondary hover:bg-[#b95f04]' : 'bg-primary hover:bg-emerald-deep'}`}
          disabled={isPending}
          type="submit"
        >
          {isPending ? 'Menyimpan…' : 'Daftar buletin'}
        </button>
      </div>
      <input name="source" type="hidden" value={source} />
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Kosongkan kolom ini <input autoComplete="off" name="website" tabIndex={-1} type="text" />
        </label>
      </div>
      <p aria-live="polite" className={`font-body-sm text-body-sm font-semibold ${state.message ? 'mt-3' : ''} ${isDark ? 'text-[#ffd9a0]' : 'text-red-700'}`} id={messageID}>
        {state.message}
      </p>
      <p className={`mt-3 font-body-sm text-body-sm leading-6 ${mutedClass}`}>
        Email Anda hanya dipakai untuk mengirim buletin. Baca{' '}
        <Link className="font-semibold underline underline-offset-4" href="/kebijakan-privasi#buletin">kebijakan privasi</Link>.
      </p>
    </form>
  )
}
