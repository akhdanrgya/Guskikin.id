import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'

type RichTextData = Parameters<typeof convertLexicalToPlaintext>[0]['data']

export const getRichTextExcerpt = (content?: RichTextData | null, maxLength = 180) => {
  if (!content) return null

  const text = convertLexicalToPlaintext({ data: content }).replace(/\s+/g, ' ').trim()
  if (text.length <= maxLength) return text || null

  const shortened = text.slice(0, maxLength)
  return `${shortened.slice(0, shortened.lastIndexOf(' ')) || shortened}…`
}
