const entities: Record<string, string> = {
  '"': '&quot;',
  '&': '&amp;',
  "'": '&apos;',
  '<': '&lt;',
  '>': '&gt;',
}

/** Escapes text for XML and removes control characters, which XML 1.0 does not allow at all. */
export const escapeXML = (value: string) =>
  value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replace(/["&'<>]/g, (character) => entities[character])

export const createXMLResponse = (body: string, contentType = 'application/xml') =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}`, {
    headers: {
      'Cache-Control': 'public, max-age=0, s-maxage=600, stale-while-revalidate=3600',
      'Content-Type': `${contentType}; charset=utf-8`,
    },
  })
