/**
 * Public site pages the landing page links to. Until a page is built, its path shows the
 * Not Ready Yet page (a 404 that names the page), and its first segment is reserved: it is never
 * read as a company ID. Once the page exists under pages/, its static route wins over
 * /:companyId, and the entry stays here as its link.
 */
export const SITE_PAGES = {
  ticket: '/ticket',
  coupon: '/coupon',
  pricing: '/pricing',
  contact: '/contact',
  howItWorks: '/how-it-works',
} as const

export type SitePage = keyof typeof SITE_PAGES

const BY_SEGMENT = new Map(Object.entries(SITE_PAGES).map(([key, path]) => [path.slice(1), key as SitePage]))

/** The site page a first URL segment belongs to, if any. */
export function sitePageOf(segment: string): SitePage | undefined {
  return BY_SEGMENT.get(segment)
}
