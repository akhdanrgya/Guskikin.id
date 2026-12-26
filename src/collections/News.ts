import type { CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'

import { draftContentAccess, preventContributorPublish } from '@/access/roles'
import { publishedAtField, setPublicationDate } from '@/fields/published-at'
import { slugField } from '@/fields/slug'

const revalidateNewsPages = (slug?: string | null) => {
  revalidatePath('/berita')

  if (slug) {
    revalidatePath(`/berita/${slug}`)
  }
}

export const News: CollectionConfig = {
  slug: 'news',
  labels: {
    plural: { en: 'News', id: 'Berita' },
    singular: { en: 'News', id: 'Berita' },
  },
  admin: {
    useAsTitle: 'title',
  },
  versions: {
    drafts: true,
  },
  access: draftContentAccess,
  hooks: {
    beforeChange: [preventContributorPublish, setPublicationDate],
    afterChange: [
      ({ doc, previousDoc }) => {
        // A draft may be published after its public URL was already cached as
        // not found, so invalidate both the archive and detail routes.
        revalidateNewsPages(doc.slug)
        revalidateNewsPages(previousDoc?.slug)
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidateNewsPages(doc.slug)
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: { en: 'Title', id: 'Judul' },
      required: true,
    },
    slugField(),
    {
      name: 'excerpt',
      type: 'textarea',
      label: { en: 'Summary', id: 'Ringkasan' },
    },
    {
      name: 'content',
      type: 'richText',
      label: { en: 'Content', id: 'Isi Berita' },
      required: true,
    },
    {
      name: 'featuredImage',
      type: 'upload',
      label: { en: 'Featured Image', id: 'Gambar Utama' },
      relationTo: 'media',
    },
    {
      name: 'category',
      type: 'relationship',
      label: { en: 'Category', id: 'Kategori' },
      relationTo: 'categories',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'authors',
      type: 'relationship',
      label: { en: 'Authors', id: 'Penulis' },
      relationTo: 'authors',
      hasMany: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'tags',
      type: 'relationship',
      label: { en: 'Tags', id: 'Tag' },
      relationTo: 'tags',
      hasMany: true,
      admin: {
        position: 'sidebar',
      },
    },
    publishedAtField({ en: 'Published At', id: 'Tanggal Terbit' }),
    {
      name: 'readingTime',
      type: 'number',
      label: { en: 'Reading Time (minutes)', id: 'Waktu Baca (menit)' },
      admin: {
        description: 'Dalam menit. Kosongkan agar dihitung dari panjang tulisan.',
        position: 'sidebar',
      },
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      label: { en: 'Featured News', id: 'Berita Pilihan' },
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'isBreaking',
      type: 'checkbox',
      label: { en: 'Breaking News', id: 'Berita Terkini' },
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
