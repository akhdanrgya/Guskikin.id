import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'

import type { News, Post } from '@/payload-types'

const WORDS_PER_MINUTE = 200

/** Minutes to read a story: the editor's own number, or an estimate from the length of the text. */
export const getReadingTime = ({ content, readingTime }: Pick<News | Post, 'content' | 'readingTime'>) => {
  if (readingTime && readingTime > 0) return readingTime

  const words = convertLexicalToPlaintext({ data: content }).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}
