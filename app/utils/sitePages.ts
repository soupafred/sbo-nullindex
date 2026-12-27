/**
 * Public site pages the landing page links to. Until a page is built, its path shows Not Found,
 * and its first segment is reserved: it is never read as a company ID. Once the page exists
 * under pages/, its static route wins over /:companyId, and the entry stays here as its link.
 */
export const SITE_PAGES = {
  ticket: '/ticket',
  coupon: '/coupon',
  pricing: '/pricing',
  contact: '/contact',
  howItWorks: '/how-it-works',
} as const

/** First URL segments that belong to the site, not to a company. */
export const RESERVED_SEGMENTS: ReadonlySet<string> = new Set(Object.values(SITE_PAGES).map(path => path.slice(1)))
