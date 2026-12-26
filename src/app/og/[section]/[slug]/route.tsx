import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

import { getDawuhBySlug } from '@/lib/dawuh'
import { formatEventDateLine, getEventBySlug } from '@/lib/events'
import { siteName } from '@/lib/site'

type Card = { eyebrow: string; footer: string; isQuote: boolean; title: string }

const ASSETS = path.join(process.cwd(), 'src/assets')
const MAX_LENGTH = 220

const loadAssets = async () => {
  const [bold, italic, sans, logo] = await Promise.all([
    readFile(path.join(ASSETS, 'fonts/playfair-display-latin-700-normal.woff')),
    readFile(path.join(ASSETS, 'fonts/playfair-display-latin-700-italic.woff')),
    readFile(path.join(ASSETS, 'fonts/plus-jakarta-sans-latin-600-normal.woff')),
    readFile(path.join(ASSETS, 'logo-og.png'), 'base64'),
  ])
  return { bold, italic, logo: `data:image/png;base64,${logo}`, sans }
}

// Kept between requests, but a failed read must not be remembered.
let assets: ReturnType<typeof loadAssets> | undefined
const getAssets = () =>
  (assets ??= loadAssets().catch((error) => {
    assets = undefined
    throw error
  }))

const shorten = (text: string) => {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= MAX_LENGTH) return clean
  const cut = clean.slice(0, MAX_LENGTH)
  return `${cut.slice(0, cut.lastIndexOf(' ')) || cut}…`
}

const getCard = async (section: string, slug: string): Promise<Card | null> => {
  if (section === 'dawuh') {
    const record = await getDawuhBySlug(slug)
    return record
      ? {
          eyebrow: record.context || 'Mutiara Dawuh',
          footer: record.source || 'K.H. Abdul Hakim Mahfudz',
          isQuote: true,
          title: record.quote,
        }
      : null
  }
  if (section === 'agenda') {
    const event = await getEventBySlug(slug)
    return event
      ? {
          eyebrow: event.scheduleLabel || formatEventDateLine(event),
          footer: [event.venue, event.city].filter(Boolean).join(', ') || 'Agenda Gus Kikin',
          isQuote: false,
          title: event.title,
        }
      : null
  }
  return null
}

const getTitleSize = (length: number) => (length > 160 ? 40 : length > 90 ? 48 : 60)

/** Share image for quotes and events that have no picture of their own. */
export async function GET(_: Request, { params }: { params: Promise<{ section: string; slug: string }> }) {
  const { section, slug } = await params
  const card = await getCard(section, slug)
  if (!card) return new Response('Not found', { status: 404 })

  const { bold, italic, logo, sans } = await getAssets()
  const title = shorten(card.title)

  return new ImageResponse(
    (
      <div
        style={{
          background: '#fdfbf7',
          borderLeft: '18px solid #0f5132',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'Jakarta',
          height: '100%',
          justifyContent: 'space-between',
          padding: '64px 72px',
          width: '100%',
        }}
      >
        <div style={{ color: '#a85400', display: 'flex', fontSize: 28 }}>{shorten(card.eyebrow)}</div>
        <div
          style={{
            color: '#0f5132',
            display: 'flex',
            fontFamily: 'Playfair',
            fontSize: getTitleSize(title.length),
            fontStyle: card.isQuote ? 'italic' : 'normal',
            lineHeight: 1.28,
          }}
        >
          {card.isQuote ? `“${title}”` : title}
        </div>
        <div style={{ alignItems: 'center', display: 'flex', gap: 24 }}>
          {/* next/image does not work inside ImageResponse. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" height={76} src={logo} width={87} />
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 26 }}>
            <span style={{ color: '#0f5132' }}>{siteName}</span>
            <span style={{ color: '#64748b' }}>{shorten(card.footer)}</span>
          </div>
        </div>
      </div>
    ),
    {
      fonts: [
        { data: bold, name: 'Playfair', style: 'normal', weight: 700 },
        { data: italic, name: 'Playfair', style: 'italic', weight: 700 },
        { data: sans, name: 'Jakarta', style: 'normal', weight: 600 },
      ],
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' },
      height: 630,
      width: 1200,
    },
  )
}
