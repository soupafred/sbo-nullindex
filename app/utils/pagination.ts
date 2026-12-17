/** A page number, or `'gap'` for the "…" between distant pages. */
export type PageItem = number | 'gap'

/**
 * Pages shown by numbered Pagination (design system › Navigation): the first, the last and
 * the pages next to the current one. A gap of a single page shows that page instead of "…".
 * `pageItems(2, 65)` → `[1, 2, 3, 'gap', 65]`.
 */
export function pageItems(current: number, last: number): PageItem[] {
  if (last < 1) return []
  const shown = [...new Set([1, current - 1, current, current + 1, last])]
    .filter(p => p >= 1 && p <= last)
    .sort((a, b) => a - b)
  const items: PageItem[] = []
  let previous = 0
  for (const page of shown) {
    if (page - previous === 2) items.push(previous + 1)
    else if (page - previous > 2) items.push('gap')
    items.push(page)
    previous = page
  }
  return items
}
