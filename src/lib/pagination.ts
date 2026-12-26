type SearchParamValue = string | string[] | undefined

export const firstParam = (value: SearchParamValue) => (Array.isArray(value) ? value[0] : value)?.trim() ?? ''

export const parsePage = (value: SearchParamValue) => {
  const page = Number.parseInt(firstParam(value), 10)
  return Number.isSafeInteger(page) ? Math.max(1, page) : 1
}
