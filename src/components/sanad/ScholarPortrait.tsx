import Image from 'next/image'

import type { Media } from '@/payload-types'

export function ScholarPortrait({ name, portrait, size }: { name: string; portrait: Media | null; size: number }) {
  const src = portrait?.sizes?.avatar?.url || portrait?.url

  return src ? (
    <Image
      alt={portrait?.alt || `Potret ${name}`}
      className="shrink-0 rounded-full object-cover"
      height={size}
      src={src}
      style={{ height: size, width: size }}
      width={size}
    />
  ) : (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full bg-primary font-editorial font-bold text-white"
      style={{ fontSize: size * 0.4, height: size, width: size }}
    >
      {/* Honorifics such as "K.H." say nothing about the name, so the first full word is used. */}
      {(name.split(/\s+/).find((word) => !word.includes('.')) ?? name).charAt(0).toUpperCase()}
    </span>
  )
}
