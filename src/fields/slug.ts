import type { FieldHook, TextField } from 'payload'

import { slugify } from '@/lib/slug'

type SlugFieldOptions = {
  /** Field the slug is made from when the editor leaves it empty. */
  from?: string
  /** Addresses already used by fixed pages. */
  reserved?: readonly string[]
  sidebar?: boolean
}

const MAX_ATTEMPTS = 50

const fillSlug =
  (from: string, reserved: readonly string[]): FieldHook =>
  async ({ collection, data, originalDoc, req, value }) => {
    // Published addresses must not move just because an unrelated field was saved.
    if (value && value === originalDoc?.slug) return value

    const typed = typeof value === 'string' ? slugify(value) : ''
    if (typed) return typed

    const source = data?.[from] ?? originalDoc?.[from]
    if (typeof source !== 'string' || !source.trim() || !collection) return value

    const base = slugify(source) || `${collection.slug}-${Date.now().toString(36)}`
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      const candidate = attempt === 1 ? base : `${base}-${attempt}`
      if (reserved.includes(candidate)) continue

      const { totalDocs } = await req.payload.count({
        collection: collection.slug,
        req,
        where: {
          and: [
            { slug: { equals: candidate } },
            ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
          ],
        },
      })
      if (!totalDocs) return candidate
    }
    return `${base}-${Date.now().toString(36)}`
  }

export const slugField = ({
  from = 'title',
  reserved = [],
  sidebar = true,
}: SlugFieldOptions = {}): TextField => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  admin: {
    description: 'Bagian akhir alamat halaman. Kosongkan agar dibuat otomatis.',
    ...(sidebar ? { position: 'sidebar' as const } : {}),
  },
  hooks: {
    beforeValidate: [fillSlug(from, reserved)],
  },
  // An empty slug passes here so the form can be submitted; the hook above fills it on the server.
  validate: (value: unknown) =>
    typeof value === 'string' && reserved.includes(slugify(value))
      ? 'Alamat ini sudah dipakai halaman lain di situs. Pilih slug yang berbeda.'
      : true,
})
