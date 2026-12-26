const VIDEO_ID = /^[\w-]{11}$/
const HOSTS = new Set(['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'])

/** Accepts a bare video ID or any common YouTube address. Returns null for channels and other sites. */
export const getYouTubeId = (value?: string | null) => {
  const input = value?.trim()
  if (!input) return null
  if (VIDEO_ID.test(input)) return input

  const address = /^https?:\/\//i.test(input) ? input : `https://${input}`
  if (!URL.canParse(address)) return null

  const { hostname, pathname, searchParams } = new URL(address)
  const host = hostname.replace(/^www\./, '')
  const [section, id] = pathname.split('/').filter(Boolean)
  let candidate: string | null | undefined = null
  if (host === 'youtu.be') candidate = section
  else if (HOSTS.has(host)) {
    candidate = ['embed', 'live', 'shorts', 'v'].includes(section) ? id : searchParams.get('v')
  }
  return candidate && VIDEO_ID.test(candidate) ? candidate : null
}
