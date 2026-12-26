import type { CollectionConfig } from 'payload'

import {
  isSuperAdmin,
  isSuperAdminField,
  isSuperAdminOrSelf,
  keepSuperAdminOnChange,
  keepSuperAdminOnDelete,
} from '@/access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  access: {
    create: isSuperAdmin,
    delete: isSuperAdmin,
    read: isSuperAdminOrSelf,
    unlock: isSuperAdmin,
    update: isSuperAdminOrSelf,
  },
  hooks: {
    beforeChange: [keepSuperAdminOnChange],
    beforeDelete: [keepSuperAdminOnDelete],
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Super Admin', value: 'super-admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Author', value: 'author' },
        { label: 'Contributor', value: 'contributor' },
      ],
      defaultValue: ({ user }) => (user ? 'contributor' : 'super-admin'),
      required: true,
      access: {
        create: isSuperAdminField,
        update: isSuperAdminField,
      },
    },
  ],
}
