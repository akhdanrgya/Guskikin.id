import type { CollectionBeforeChangeHook, DateField } from 'payload'

export const publishedAtField = (label?: DateField['label']): DateField => ({
  name: 'publishedAt',
  type: 'date',
  ...(label ? { label } : {}),
  admin: {
    date: {
      displayFormat: 'd MMM yyyy, HH:mm',
      pickerAppearance: 'dayAndTime',
      timeFormat: 'HH:mm',
      timeIntervals: 15,
    },
    description:
      'Terisi otomatis saat diterbitkan. Isi dengan waktu yang akan datang untuk menjadwalkan tayang.',
    position: 'sidebar',
  },
})

/** Fills the date on first publication. Records that were already public keep their original date. */
export const setPublicationDate: CollectionBeforeChangeHook = ({ data, operation, originalDoc }) => {
  // Collections without drafts have no status and are public from the first save.
  const isPublished = (data._status ?? 'published') === 'published'
  const publishedAt = 'publishedAt' in data ? data.publishedAt : originalDoc?.publishedAt
  if (!isPublished || publishedAt) return data

  const wasPublished =
    operation === 'update' && (originalDoc?._status ?? 'published') === 'published'
  return {
    ...data,
    publishedAt: wasPublished ? originalDoc.createdAt : new Date().toISOString(),
  }
}
