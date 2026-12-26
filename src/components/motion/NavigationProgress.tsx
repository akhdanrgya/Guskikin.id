'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

const TIMEOUT = 15_000

/** Pathname a click is about to open in this tab, or null when the browser handles it differently. */
const getDestination = (event: MouseEvent) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null

  const link = event.target instanceof Element ? event.target.closest('a') : null
  if (!link?.href || link.hasAttribute('download') || (link.target && link.target !== '_self')) return null

  const url = new URL(link.href)
  // Paths with an extension, such as /rss.xml, are files rather than pages.
  if (url.origin !== window.location.origin || /\.\w+$/.test(url.pathname)) return null
  return url.pathname
}

/**
 * Detail pages have no loading skeleton, because streaming one would lock the response to status
 * 200 before the page knows whether its content exists. This bar gives feedback in the meantime.
 */
export function NavigationProgress() {
  const pathname = usePathname()
  const [leaving, setLeaving] = useState<string | null>(null)

  useEffect(() => {
    let timer: number | undefined
    const handleClick = (event: MouseEvent) => {
      const destination = getDestination(event)
      if (!destination || destination === window.location.pathname) return

      setLeaving(window.location.pathname)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setLeaving(null), TIMEOUT)
    }

    document.addEventListener('click', handleClick, true)
    return () => {
      document.removeEventListener('click', handleClick, true)
      window.clearTimeout(timer)
      setLeaving(null)
    }
  }, [pathname])

  if (leaving !== pathname) return null

  return (
    <div
      aria-label="Memuat halaman"
      className="navigation-progress fixed inset-x-0 top-0 z-[110] h-1 origin-left bg-secondary"
      role="progressbar"
    />
  )
}
