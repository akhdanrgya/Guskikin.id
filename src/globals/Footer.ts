import type { GlobalConfig } from 'payload'

import { isEditor } from '@/access/roles'
import { validateLink } from '@/lib/links'

const requiredLink = (value: unknown) => (value ? validateLink(value) : 'Tautan wajib diisi.')

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
    update: isEditor,
  },
  fields: [
    {
      name: 'rubrikLinks',
      type: 'array',
      label: 'Rubrik',
      admin: {
        description: 'Kosongkan untuk memakai tautan bawaan.',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          required: true,
          validate: requiredLink,
        },
      ],
    },
    {
      name: 'tautanLembaga',
      type: 'array',
      label: 'Tautan Lembaga',
      admin: {
        description: 'Kolom tambahan di bagian bawah situs. Tidak tampil jika kosong.',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          required: true,
          validate: requiredLink,
        },
      ],
    },
  ],
}
