import { ICONS } from './icons'

/**
 * Company-scoped modules, in display order. `key` is also the URL segment
 * (/:companyId/<key>) and the i18n key under `nav.` for its label.
 */
export const COMPANY_MODULES = [
  { key: 'ticket', icon: ICONS.ticketTypes },
  { key: 'coupon', icon: ICONS.coupons },
] as const

export type CompanyModuleKey = typeof COMPANY_MODULES[number]['key']

export function isCompanyModuleKey(value: unknown): value is CompanyModuleKey {
  return COMPANY_MODULES.some(m => m.key === value)
}
