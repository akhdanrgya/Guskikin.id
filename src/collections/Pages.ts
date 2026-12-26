import type { CollectionConfig } from 'payload'

import { contentAccess, isEditor } from '@/access/roles'
import { slugField } from '@/fields/slug'
import { reservedPageSlugs } from '@/lib/site'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    ...contentAccess,
    create: isEditor,
    update: isEditor,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    slugField({ reserved: reservedPageSlugs }),
    {
      name: 'content',
      type: 'richText',
    },
  ],
}
