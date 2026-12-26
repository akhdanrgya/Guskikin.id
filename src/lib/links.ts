/** Links typed in the admin panel may only point inside the site, to a website, or to an email address. */
const ALLOWED_LINK = /^(\/(?!\/)|https:\/\/|mailto:)\S*$/i

export const isAllowedLink = (value: unknown): value is string =>
  typeof value === 'string' && ALLOWED_LINK.test(value.trim())

export const validateLink = (value: unknown) =>
  !value ||
  isAllowedLink(value) ||
  'Awali dengan / untuk halaman di situs ini, atau https:// untuk situs lain.'

export type SiteLink = { href: string; label: string }
