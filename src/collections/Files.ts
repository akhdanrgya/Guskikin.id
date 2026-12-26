import type { CollectionConfig } from 'payload'

import { contentAccess } from '@/access/roles'

export const Files: CollectionConfig = {
  slug: 'files',
  labels: {
    plural: { en: 'Audio and PDF Files', id: 'Berkas Audio dan PDF' },
    singular: { en: 'File', id: 'Berkas' },
  },
  admin: {
    useAsTitle: 'title',
  },
  access: contentAccess,
  upload: {
    staticDir: 'public/files',
    mimeTypes: ['audio/*', 'application/pdf'],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: { en: 'Title', id: 'Judul' },
      required: true,
    },
  ],
}
