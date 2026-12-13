/**
 * Display formatting for dates, numbers and money, following the Style Guide
 * ("Content and language › Dates, numbers and money").
 *
 * - Latin digits in both languages (project decision), comma thousands, dot decimals.
 * - Raw `Intl` output for `km` doesn't always match the guide (e.g. USD as `1,240.00$`),
 *   so numbers and money are formatted with fixed rules here, not per locale.
 * - Every date function takes a time zone. Never rely on the runtime's zone: the server
 *   and the browser would disagree and break hydration.
 * - Inputs are raw API values: numbers, and ISO 8601 strings or Date objects for dates.
 *
 * In components, prefer `useFormat()`, which binds the current locale.
 */

export type AppLocale = 'en' | 'km'

/** Default time zone until companies/events carry their own (Cambodia, ICT, UTC+7). */
export const APP_TIME_ZONE = 'Asia/Phnom_Penh'

export type DateInput = string | number | Date

const MINUS = '−'

// Intl locale per app locale for dates. en-GB gives day-month-year ("13 Dec 2026").
const DATE_LOCALE: Record<AppLocale, string> = { en: 'en-GB', km: 'km' }

function toDate(value: DateInput): Date {
  return value instanceof Date ? value : new Date(value)
}

/** Replace ASCII hyphen-minus used as a negative sign with a true minus sign. */
function withMinus(text: string): string {
  return text.replace(/^-/, MINUS)
}

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1)
}

// Formatters are costly to create; cache them by their options.
const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat | Intl.RelativeTimeFormat>()

function numberFormat(options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `n|${JSON.stringify(options)}`
  let f = cache.get(key) as Intl.NumberFormat | undefined
  if (!f) {
    f = new Intl.NumberFormat('en-US', { numberingSystem: 'latn', ...options })
    cache.set(key, f)
  }
  return f
}

function dateFormat(locale: AppLocale, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `d|${locale}|${JSON.stringify(options)}`
  let f = cache.get(key) as Intl.DateTimeFormat | undefined
  if (!f) {
    f = new Intl.DateTimeFormat(DATE_LOCALE[locale], { numberingSystem: 'latn', ...options })
    cache.set(key, f)
  }
  return f
}

function relativeFormat(locale: AppLocale): Intl.RelativeTimeFormat {
  const key = `r|${locale}`
  let f = cache.get(key) as Intl.RelativeTimeFormat | undefined
  if (!f) {
    // en "short" gives "5 min ago"; km "short" doubles the zero-width spaces, so km uses "long".
    f = new Intl.RelativeTimeFormat(DATE_LOCALE[locale], {
      numeric: 'auto',
      style: locale === 'en' ? 'short' : 'long',
      numberingSystem: 'latn',
    })
    cache.set(key, f)
  }
  return f
}

// ------------------------------------------------------------------ Numbers

/** `1,284` · `12.5`. Up to `maximumFractionDigits` decimals (default 2). */
export function formatNumber(value: number, maximumFractionDigits = 2): string {
  return withMinus(numberFormat({ maximumFractionDigits }).format(value))
}

/** `12.4K` · `1.2M`. Chart axes and small tiles only; tables and tooltips use formatNumber. */
export function formatCompact(value: number): string {
  return withMinus(numberFormat({ notation: 'compact', maximumFractionDigits: 1 }).format(value))
}

/**
 * Percent from a ratio: `0.125` → `12.5%`. At most one decimal, no space.
 * `signed: true` shows the sign for changes: `+8.2%`, `−3.1%`.
 */
export function formatPercent(ratio: number, { signed = false } = {}): string {
  return withMinus(numberFormat({
    style: 'percent',
    maximumFractionDigits: 1,
    signDisplay: signed ? 'exceptZero' : 'auto',
  }).format(ratio))
}

// -------------------------------------------------------------------- Money

/** `$1,240.00` · `−$45.00`. Always 2 decimals, symbol first, minus before the symbol. */
export function formatUsd(amount: number): string {
  return withMinus(numberFormat({ style: 'currency', currency: 'USD' }).format(amount))
}

/** `5,000,000៛`. No decimals, symbol after with no space. */
export function formatRiel(amount: number): string {
  return `${withMinus(numberFormat({ maximumFractionDigits: 0 }).format(Math.round(amount)))}៛`
}

export type Currency = 'USD' | 'KHR'

export function formatMoney(amount: number, currency: Currency): string {
  return currency === 'KHR' ? formatRiel(amount) : formatUsd(amount)
}

// -------------------------------------------------------------------- Dates

/** `13 Dec 2026` · `13 ធ្នូ 2026`. */
export function formatDate(value: DateInput, locale: AppLocale, timeZone = APP_TIME_ZONE): string {
  return dateFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone }).format(toDate(value))
}

/**
 * `13 Dec` for tables and charts. Adds the year only when it isn't the current year
 * (relative to `now`, in the same time zone).
 */
export function formatShortDate(
  value: DateInput,
  locale: AppLocale,
  timeZone = APP_TIME_ZONE,
  now: DateInput = new Date(),
): string {
  const date = toDate(value)
  const year = (d: Date) => dateFormat('en', { year: 'numeric', timeZone }).format(d)
  if (year(date) !== year(toDate(now))) return formatDate(date, locale, timeZone)
  return dateFormat(locale, { day: 'numeric', month: 'short', timeZone }).format(date)
}

/** `19:30`, 24-hour. */
export function formatTime(value: DateInput, locale: AppLocale, timeZone = APP_TIME_ZONE): string {
  return dateFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(toDate(value))
}

/** `13 Dec 2026, 19:30`, 24-hour, in the given (event's) time zone. */
export function formatDateTime(value: DateInput, locale: AppLocale, timeZone = APP_TIME_ZONE): string {
  return `${formatDate(value, locale, timeZone)}, ${formatTime(value, locale, timeZone)}`
}

/**
 * `13–15 Dec 2026` (en dash, no spaces) within one month;
 * `28 Nov – 13 Dec 2026` or `28 Dec 2026 – 2 Jan 2027` when the month changes.
 */
export function formatDateRange(
  start: DateInput,
  end: DateInput,
  locale: AppLocale,
  timeZone = APP_TIME_ZONE,
): string {
  const f = dateFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone })
  const a = toDate(start)
  const b = toDate(end)
  const monthKey = (d: Date) => dateFormat('en', { month: 'numeric', year: 'numeric', timeZone }).format(d)
  const sameMonth = monthKey(a) === monthKey(b)
  return f.formatRange(a, b).replace(/\s*[–-]\s*/, sameMonth ? '–' : ' – ')
}

/**
 * Activity feeds only, under 48 hours: `Now`, `5 min ago`, `3 hr ago`, `Yesterday, 14:20`.
 * Older values (or future ones) fall back to the absolute date and time.
 * Depends on the current time — render it client-side to avoid hydration mismatches.
 */
export function formatRelativeTime(
  value: DateInput,
  locale: AppLocale,
  timeZone = APP_TIME_ZONE,
  now: DateInput = new Date(),
): string {
  const date = toDate(value)
  const current = toDate(now)
  const seconds = Math.round((current.getTime() - date.getTime()) / 1000)
  if (seconds < 0 || seconds >= 48 * 3600) return formatDateTime(date, locale, timeZone)

  const rtf = relativeFormat(locale)
  const dayKey = (d: Date) => dateFormat('en', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone }).format(d)
  const yesterday = new Date(current.getTime() - 24 * 3600 * 1000)

  let text: string
  if (seconds < 60) text = rtf.format(0, 'second')
  else if (seconds < 3600) text = rtf.format(-Math.floor(seconds / 60), 'minute')
  else if (dayKey(date) === dayKey(current)) text = rtf.format(-Math.floor(seconds / 3600), 'hour')
  else if (dayKey(date) === dayKey(yesterday)) text = `${rtf.format(-1, 'day')}, ${formatTime(date, locale, timeZone)}`
  else return formatDateTime(date, locale, timeZone)

  return locale === 'en' ? capitalize(text) : text
}
