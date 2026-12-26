import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload } from 'payload'

import {
  contentTypes,
  getContentItems,
  type ContentCollection,
  type ContentItem,
  type ContentRef,
} from '@/lib/content-items'

type SQL = ReturnType<typeof sql>

export const SEARCH_PAGE_SIZE = 12
export const MIN_QUERY_LENGTH = 2

const MAX_QUERY_LENGTH = 100
const MAX_WORDS = 8
const SNIPPET_LENGTH = 220

export type SearchResponse = {
  counts: Partial<Record<ContentCollection, number>>
  error: boolean
  page: number
  results: ContentItem[]
  total: number
  totalPages: number
}

type Source = { body?: string; date: string; fields: string[]; table: string; title: string; where: string }

// Must match the read access of the collections; the records are loaded through those rules anyway.
const isDue = '("published_at" IS NULL OR "published_at" <= now())'
const isPublished = `"_status" = 'published' AND ${isDue}`

const sources: Record<ContentCollection, Source> = {
  posts: { body: 'content', date: 'coalesce("published_at", "created_at")', fields: ['excerpt'], table: 'posts', title: 'title', where: isPublished },
  news: { body: 'content', date: 'coalesce("published_at", "created_at")', fields: ['excerpt'], table: 'news', title: 'title', where: isPublished },
  dawuh: { date: 'coalesce("date", "created_at")', fields: ['context', 'source'], table: 'dawuh', title: 'quote', where: 'true' },
  khazanah: { body: 'content', date: '"created_at"', fields: ['source'], table: 'khazanah', title: 'title', where: 'true' },
  events: { date: '"start_date"', fields: ['description', 'venue', 'address', 'city', 'organizer'], table: 'events', title: 'title', where: 'true' },
  'media-contents': { body: 'transcript', date: 'coalesce("published_at", "created_at")', fields: ['description', 'speaker', 'host', 'series', 'location'], table: 'media_contents', title: 'title', where: isDue },
  'community-posts': { body: 'content', date: '"created_at"', fields: [], table: 'community_posts', title: 'title', where: 'true' },
}

const collections = Object.keys(sources) as ContentCollection[]

const toPattern = (text: string) => `%${text.replace(/[\\%_]/g, '\\$&')}%`

const getWords = (query: string) => [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))].slice(0, MAX_WORDS)

/** Every word has to occur somewhere in the record. Column names come from the list above, never from the visitor. */
const createSourceQuery = (collection: ContentCollection, words: string[], query: string): SQL => {
  const { body, date, fields, table, title, where } = sources[collection]
  const columns = [title, ...fields].map((column) => `"${column}"`)
  // The rich text is JSON, so only its text nodes are searched and not the names of its keys.
  if (body) columns.push(`jsonb_path_query_array("${body}", 'strict $.**.text')::text`)
  const text = sql.raw(`concat_ws(' ', ${columns.join(', ')})`)
  const heading = sql.raw(`"${title}"`)
  const matchAll = (target: SQL) =>
    sql.join(words.map((word) => sql`${target} ILIKE ${toPattern(word)}`), sql` AND `)

  return sql`
    SELECT ${collection}::text AS collection, "id", ${sql.raw(date)} AS date,
      CASE WHEN ${heading} ILIKE ${toPattern(query)} THEN 2 WHEN ${matchAll(heading)} THEN 1 ELSE 0 END AS rank
    FROM ${sql.raw(`"${table}"`)}
    WHERE ${sql.raw(where)} AND ${matchAll(text)}`
}

/** The part of the text around the first match, so the reader sees why the record was found. */
const createSnippet = ({ body, excerpt }: ContentItem, words: string[]) => {
  const candidates = [excerpt, body].filter((text): text is string => Boolean(text))
  const text = candidates.find((candidate) => words.some((word) => candidate.toLowerCase().includes(word)))
  if (!text) return candidates[0]?.slice(0, SNIPPET_LENGTH) ?? null

  const lower = text.toLowerCase()
  const match = Math.min(...words.map((word) => lower.indexOf(word)).filter((index) => index >= 0))
  const start = match < SNIPPET_LENGTH / 2 ? 0 : text.lastIndexOf(' ', match - SNIPPET_LENGTH / 3) + 1
  const end = text.length <= start + SNIPPET_LENGTH ? text.length : text.lastIndexOf(' ', start + SNIPPET_LENGTH)
  const stop = end > start ? end : start + SNIPPET_LENGTH
  return `${start ? '… ' : ''}${text.slice(start, stop)}${stop < text.length ? ' …' : ''}`
}

const emptyResponse: SearchResponse = { counts: {}, error: false, page: 1, results: [], total: 0, totalPages: 0 }

export const searchSite = async ({
  collection,
  page,
  query: rawQuery,
}: {
  collection: ContentCollection | null
  page: number
  query: string
}): Promise<SearchResponse> => {
  const query = rawQuery.trim().slice(0, MAX_QUERY_LENGTH)
  if (query.length < MIN_QUERY_LENGTH) return emptyResponse

  try {
    const payload = await getPayload({ config })
    const words = getWords(query)
    const { rows } = await payload.db.drizzle.execute(sql`
      ${sql.join(collections.map((name) => createSourceQuery(name, words, query)), sql` UNION ALL `)}
      ORDER BY rank DESC, date DESC, id DESC`)
    const matches = rows.map((row) => ({
      collection: row.collection as ContentCollection,
      id: Number(row.id),
    })) satisfies ContentRef[]

    const counts: SearchResponse['counts'] = {}
    for (const match of matches) counts[match.collection] = (counts[match.collection] ?? 0) + 1

    const selected = collection ? matches.filter((match) => match.collection === collection) : matches
    const totalPages = Math.ceil(selected.length / SEARCH_PAGE_SIZE)
    const currentPage = Math.min(Math.max(1, page), Math.max(1, totalPages))
    const start = (currentPage - 1) * SEARCH_PAGE_SIZE
    const items = await getContentItems(payload, selected.slice(start, start + SEARCH_PAGE_SIZE))

    return {
      counts,
      error: false,
      page: currentPage,
      results: items.map((item) => ({ ...item, body: null, excerpt: createSnippet(item, words) })),
      total: matches.length,
      totalPages,
    }
  } catch (error) {
    console.error('Unable to search site', error)
    return { ...emptyResponse, error: true }
  }
}
