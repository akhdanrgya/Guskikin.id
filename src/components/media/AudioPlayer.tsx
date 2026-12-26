'use client'

import { Pause, Play, X } from 'lucide-react'
import Link from 'next/link'
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

export type AudioTrack = {
  href: string
  src: string
  subtitle?: string | null
  title: string
}

type AudioPlayerState = {
  isPlaying: boolean
  toggle: (track: AudioTrack) => void
  track: AudioTrack | null
}

const AudioPlayerContext = createContext<AudioPlayerState | null>(null)

const formatTime = (value: number) => {
  if (!Number.isFinite(value)) return '--:--'
  const seconds = Math.floor(value)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const rest = String(seconds % 60).padStart(2, '0')
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`
}

/** Keeps one audio element alive in the layout, so a recording continues while the reader browses. */
export function AudioPlayerProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [track, setTrack] = useState<AudioTrack | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(Number.NaN)
  const [hasError, setHasError] = useState(false)

  const play = useCallback(() => {
    // Playback problems are reported by the element's own error event.
    audioRef.current?.play().catch(() => undefined)
  }, [])

  const toggle = useCallback(
    (next: AudioTrack) => {
      const audio = audioRef.current
      if (!audio) return

      if (track?.src !== next.src) {
        audio.src = next.src
        setTrack(next)
        setTime(0)
        setDuration(Number.NaN)
        setHasError(false)
        play()
      } else if (audio.paused) play()
      else audio.pause()
    },
    [play, track?.src],
  )

  const close = () => {
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
    setTrack(null)
  }

  const value = useMemo(() => ({ isPlaying, toggle, track }), [isPlaying, toggle, track])
  const canSeek = Number.isFinite(duration) && duration > 0

  return (
    <AudioPlayerContext.Provider value={value}>
      {children}
      {track ? <div aria-hidden="true" className="h-28 bg-cream-bg sm:h-20" /> : null}
      <audio
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
        onEnded={() => setIsPlaying(false)}
        onError={(event) => {
          if (event.currentTarget.getAttribute('src')) setHasError(true)
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        preload="none"
        ref={audioRef}
      />
      {track ? (
        <section
          aria-label="Pemutar audio"
          className="fixed inset-x-0 bottom-0 z-[90] border-t border-white/10 bg-emerald-deep text-white shadow-[0_-10px_30px_rgba(6,78,59,0.25)]"
        >
          <div className="mx-auto grid max-w-container-max grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-gutter-mobile py-3 sm:grid-cols-[auto_minmax(0,16rem)_minmax(0,1fr)_auto] sm:px-gutter-tablet lg:px-gutter-desktop">
            <button
              aria-label={isPlaying ? 'Jeda' : 'Putar'}
              className="grid size-11 place-items-center rounded-full bg-white text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5bd66]"
              onClick={() => toggle(track)}
              type="button"
            >
              {isPlaying ? (
                <Pause aria-hidden="true" className="size-5 fill-current" />
              ) : (
                <Play aria-hidden="true" className="ml-0.5 size-5 fill-current" />
              )}
            </button>
            <div className="min-w-0">
              <Link
                className="block truncate font-label-md text-label-md font-bold hover:underline"
                href={track.href}
              >
                {track.title}
              </Link>
              <p aria-live="polite" className="truncate font-caption text-caption text-white/70">
                {hasError ? 'Rekaman tidak dapat diputar.' : track.subtitle}
              </p>
            </div>
            <div className="order-last col-span-full flex items-center gap-3 font-caption text-caption tabular-nums text-white/80 sm:order-none sm:col-span-1">
              <span>{formatTime(time)}</span>
              <input
                aria-label="Posisi rekaman"
                aria-valuetext={`${formatTime(time)} dari ${formatTime(duration)}`}
                className="h-6 min-w-0 flex-1 accent-[#f5bd66]"
                disabled={!canSeek}
                max={canSeek ? duration : 0}
                min={0}
                onChange={(event) => {
                  const position = Number(event.target.value)
                  if (audioRef.current) audioRef.current.currentTime = position
                  setTime(position)
                }}
                step={1}
                type="range"
                value={canSeek ? Math.min(time, duration) : 0}
              />
              <span>{formatTime(duration)}</span>
            </div>
            <button
              aria-label="Tutup pemutar"
              className="grid size-11 place-items-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
              onClick={close}
              type="button"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
        </section>
      ) : null}
    </AudioPlayerContext.Provider>
  )
}

export function PlayAudioButton({
  className,
  label = 'Dengarkan',
  track,
}: {
  className: string
  label?: string
  track: AudioTrack
}) {
  const player = useContext(AudioPlayerContext)
  const isActive = player?.track?.src === track.src && player.isPlaying
  const Icon = isActive ? Pause : Play

  return (
    <button className={className} onClick={() => player?.toggle(track)} type="button">
      <Icon aria-hidden="true" className="size-4 fill-current" /> {isActive ? 'Jeda' : label}
    </button>
  )
}
