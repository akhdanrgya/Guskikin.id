import type { CollectionConfig } from 'payload'

import { contentAccess } from '@/access/roles'
import { slugField } from '@/fields/slug'

export const Authors: CollectionConfig = {
  slug: 'authors',
  admin: {
    useAsTitle: 'name',
  },
  access: contentAccess,
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    slugField({ from: 'name', sidebar: false }),
    {
      name: 'bio',
      type: 'textarea',
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      admin: {
        components: {
          Field: '/components/admin/CircularImageUploadField',
        },
      },
    },
  ],
}
