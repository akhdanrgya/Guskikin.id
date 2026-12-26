import type { GlobalConfig } from 'payload'

import { isEditor } from '@/access/roles'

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
