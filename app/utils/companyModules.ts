/** Company-scoped modules, in display order. `key` is also the URL segment: /:companyId/<key>. */
export const COMPANY_MODULES = [
  { key: 'ticket', label: 'Tickets' },
  { key: 'coupon', label: 'Coupons' },
] as const

export type CompanyModuleKey = typeof COMPANY_MODULES[number]['key']

export function isCompanyModuleKey(value: unknown): value is CompanyModuleKey {
  return COMPANY_MODULES.some(m => m.key === value)
}
