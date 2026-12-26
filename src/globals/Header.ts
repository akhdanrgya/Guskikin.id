import type { GlobalConfig } from 'payload'

import { isEditor } from '@/access/roles'
import { validateLink } from '@/lib/links'

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
    update: isEditor,
  },
  fields: [
    {
      name: 'navItems',
      type: 'array',
      label: { en: 'Navigation', id: 'Menu Utama' },
      admin: {
        description: 'Menggantikan menu bawaan di bagian atas situs. Kosongkan untuk memakai menu bawaan.',
      },
      fields: [
        {
          name: 'link',
          type: 'group',
          fields: [
            {
              name: 'type',
              type: 'radio',
              options: [
                { label: 'Custom URL', value: 'custom' },
                { label: 'Internal Page', value: 'internal' },
              ],
              defaultValue: 'custom',
            },
            {
              name: 'label',
              type: 'text',
              required: true,
            },
            {
              name: 'url',
              type: 'text',
              validate: validateLink,
              admin: {
                condition: (_, siblingData) => siblingData?.type === 'custom',
              },
            },
            {
              name: 'reference',
              type: 'relationship',
              relationTo: 'pages',
              admin: {
                condition: (_, siblingData) => siblingData?.type === 'internal',
              },
            },
          ],
        },
      ],
    },
  ],
}
