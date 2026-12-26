import type { CollectionConfig } from 'payload'

import { isEditor } from '@/access/roles'

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  labels: {
    plural: { en: 'Newsletter Subscribers', id: 'Pelanggan Buletin' },
    singular: { en: 'Subscriber', id: 'Pelanggan' },
  },
  admin: {
    defaultColumns: ['email', 'consentedAt', 'source'],
    description: 'Alamat dari formulir buletin. Hapus barisnya bila pemilik alamat berhenti berlangganan.',
    useAsTitle: 'email',
  },
  // The public form writes through a server action, so the public API stays closed.
  access: {
    create: isEditor,
    delete: isEditor,
    read: isEditor,
    update: isEditor,
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      hooks: {
        beforeValidate: [
          ({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
        ],
      },
    },
    {
      name: 'consentedAt',
      type: 'date',
      label: { en: 'Consented At', id: 'Waktu Persetujuan' },
      required: true,
      defaultValue: () => new Date().toISOString(),
    },
    {
      name: 'source',
      type: 'text',
      label: { en: 'Source Page', id: 'Halaman Asal' },
    },
  ],
}
