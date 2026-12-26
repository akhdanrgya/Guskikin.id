const MAX_LENGTH = 80

/** Turns a title into a URL segment. Returns an empty string for text without Latin letters or digits. */
export const slugify = (value: string) => {
  const slug = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'‘’`"“”ʼʿʾ]/g, '')
    .toLowerCase()
    // Initials stay together: "K.H. Hasyim" becomes "kh-hasyim".
    .replace(/\b([a-z])\./g, '$1')
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (slug.length <= MAX_LENGTH) return slug

  const shortened = slug.slice(0, MAX_LENGTH + 1)
  return shortened.slice(0, shortened.lastIndexOf('-')) || slug.slice(0, MAX_LENGTH)
}

/** Next.js passes route params still encoded, while older records may hold spaces or symbols. */
export const decodeSlug = (value: string) => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
