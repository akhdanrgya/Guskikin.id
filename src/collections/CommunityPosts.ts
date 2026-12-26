import type { CollectionConfig } from 'payload'

import { contentAccess } from '@/access/roles'
import { slugField } from '@/fields/slug'

export const CommunityPosts: CollectionConfig = {
  slug: 'community-posts',
  admin: {
    useAsTitle: 'title',
  },
  access: contentAccess,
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
        { label: 'Alumni Tebuireng', value: 'alumni' },
        { label: 'Jamaah', value: 'jamaah' },
        { label: 'Kegiatan Sosial', value: 'sosial' },
        { label: 'Organisasi', value: 'organisasi' },
        { label: 'Program Komunitas', value: 'program' },
      ],
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'content',
      type: 'richText',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
