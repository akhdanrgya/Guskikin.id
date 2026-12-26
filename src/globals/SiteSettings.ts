import type { GlobalConfig } from 'payload'

import { isEditor } from '@/access/roles'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: {
    read: () => true,
    update: isEditor,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: { en: 'Site Title', id: 'Judul Situs' },
      admin: {
        description: 'Judul beranda di tab peramban dan hasil pencarian.',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: { en: 'Site Description', id: 'Deskripsi Situs' },
      admin: {
        description: 'Ringkasan beranda, juga dipakai halaman lain yang tidak punya ringkasan sendiri.',
      },
    },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
      label: { en: 'Share Image', id: 'Gambar Saat Dibagikan' },
      admin: {
        description: 'Tampil saat tautan tanpa gambar sendiri dibagikan. Ukuran ideal 1200 × 630 piksel.',
      },
    },
  ],
}
