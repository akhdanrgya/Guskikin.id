import type { CollectionConfig } from 'payload'

import { scheduledContentAccess } from '@/access/roles'
import { publishedAtField, setPublicationDate } from '@/fields/published-at'
import { slugField } from '@/fields/slug'

export const MediaContents: CollectionConfig = {
  slug: 'media-contents',
  admin: {
    useAsTitle: 'title',
  },
  access: scheduledContentAccess,
  hooks: {
    beforeChange: [setPublicationDate],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    slugField(),
    {
      name: 'type',
      type: 'select',
      options: [
        { label: 'Video', value: 'video' },
        { label: 'Audio', value: 'audio' },
        { label: 'Podcast', value: 'podcast' },
        { label: 'Galeri Foto', value: 'photo-gallery' },
      ],
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'thumbnail',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'youtubeId',
      type: 'text',
      admin: {
        description: 'ID video atau tautan YouTube lengkap.',
      },
    },
    {
      name: 'audioFile',
      type: 'upload',
      relationTo: 'files',
      filterOptions: { mimeType: { contains: 'audio' } },
      label: { en: 'Audio File', id: 'Berkas Audio' },
      admin: {
        condition: (_, siblingData) => ['audio', 'podcast'].includes(siblingData?.type),
        description: 'Unggah rekaman di sini, atau isi tautannya di kolom berikutnya.',
      },
    },
    {
      name: 'audioUrl',
      type: 'text',
      admin: {
        description: 'Tautan langsung ke berkas audio di tempat lain. Diabaikan jika berkas audio diunggah.',
      },
    },
    {
      name: 'videoUrl',
      type: 'text',
    },
    {
      name: 'externalUrl',
      type: 'text',
      admin: {
        description: 'Tautan tayangan atau publikasi pada kanal eksternal.',
      },
    },
    {
      name: 'downloadableFile',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Downloadable Image', id: 'Gambar Unduhan' },
    },
    {
      name: 'downloadableDocument',
      type: 'upload',
      relationTo: 'files',
      label: { en: 'Downloadable File', id: 'Berkas Unduhan (audio atau PDF)' },
    },
    {
      name: 'galleryItems',
      type: 'array',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'photo-gallery',
      },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          type: 'text',
        },
      ],
    },
    {
      name: 'duration',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'speaker',
      type: 'text',
    },
    {
      name: 'host',
      type: 'text',
    },
    {
      name: 'location',
      type: 'text',
    },
    {
      name: 'credit',
      type: 'text',
    },
    {
      name: 'resolution',
      type: 'text',
    },
    {
      name: 'fileSize',
      type: 'text',
    },
    {
      name: 'series',
      type: 'text',
    },
    {
      name: 'episode',
      type: 'number',
    },
    {
      name: 'transcript',
      type: 'richText',
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: {
        position: 'sidebar',
      },
    },
    publishedAtField(),
  ],
}
