import {
  APIError,
  type Access,
  type CollectionBeforeChangeHook,
  type CollectionBeforeDeleteHook,
  type CollectionConfig,
  type FieldAccess,
  type PayloadRequest,
  type Where,
} from 'payload'

import type { User } from '@/payload-types'

export type Role = User['role']

const ROLE_LEVEL: Record<Role, number> = {
  contributor: 0,
  author: 1,
  editor: 2,
  'super-admin': 3,
}

/** True when the user's role is at least `minimum`. Unknown roles get nothing. */
export const hasRole = (user: unknown, minimum: Role): boolean => {
  const role = (user as Partial<User> | null | undefined)?.role
  return Boolean(role && ROLE_LEVEL[role] >= ROLE_LEVEL[minimum])
}

const atLeast =
  (minimum: Role): Access =>
  ({ req }) =>
    hasRole(req.user, minimum)

export const isSuperAdmin = atLeast('super-admin')
export const isEditor = atLeast('editor')
export const isAuthor = atLeast('author')
export const isContributor = atLeast('contributor')

export const isSuperAdminField: FieldAccess = ({ req }) => hasRole(req.user, 'super-admin')

export const isSuperAdminOrSelf: Access = ({ req }) => {
  if (hasRole(req.user, 'super-admin')) return true
  return req.user ? { id: { equals: req.user.id } } : false
}

/** Collections without drafts: every save is public immediately, so contributors are excluded. */
export const contentAccess: CollectionConfig['access'] = {
  create: isAuthor,
  delete: isEditor,
  read: () => true,
  update: isAuthor,
}

/** Records dated in the future stay hidden from the public until that moment. */
const isDue = (): Where => ({
  or: [
    { publishedAt: { exists: false } },
    { publishedAt: { less_than_equal: new Date().toISOString() } },
  ],
})

/** Like `contentAccess`, for collections with a publication date but no drafts. */
export const scheduledContentAccess: CollectionConfig['access'] = {
  ...contentAccess,
  read: ({ req }) => hasRole(req.user, 'contributor') || isDue(),
}

/** Collections with drafts: contributors may write drafts, authors and above may publish. */
export const draftContentAccess: CollectionConfig['access'] = {
  create: ({ data, req }) =>
    hasRole(req.user, 'author') ||
    (hasRole(req.user, 'contributor') && data?._status !== 'published'),
  delete: isEditor,
  // Signed-in staff see drafts; the public API only ever returns published records.
  read: ({ req }) =>
    hasRole(req.user, 'contributor') || {
      and: [{ _status: { equals: 'published' } }, isDue()],
    },
  update: ({ data, req }) => {
    if (hasRole(req.user, 'author')) return true
    if (!hasRole(req.user, 'contributor') || data?._status === 'published') return false
    return { _status: { equals: 'draft' } }
  },
}

/**
 * Restoring an old version does not pass its data to `access.update`, so a
 * contributor could otherwise republish a previously published version.
 */
export const preventContributorPublish: CollectionBeforeChangeHook = ({ data, req }) => {
  if (req.user && !hasRole(req.user, 'author') && data._status === 'published') {
    throw new APIError('Kontributor hanya dapat menyimpan draf.', 403, null, true)
  }
  return data
}

const assertAnotherSuperAdmin = async (req: PayloadRequest, id: number | string) => {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    req,
    where: { and: [{ role: { equals: 'super-admin' } }, { id: { not_equals: id } }] },
  })
  if (!totalDocs) {
    throw new APIError('Harus ada minimal satu Super Admin.', 400, null, true)
  }
}

export const keepSuperAdminOnChange: CollectionBeforeChangeHook<User> = async ({
  data,
  originalDoc,
  req,
}) => {
  if (originalDoc?.role === 'super-admin' && data.role && data.role !== 'super-admin') {
    await assertAnotherSuperAdmin(req, originalDoc.id)
  }
  return data
}

export const keepSuperAdminOnDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const user = await req.payload.findByID({ collection: 'users', depth: 0, id, req })
  if (user.role === 'super-admin') await assertAnotherSuperAdmin(req, id)
}
