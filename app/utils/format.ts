/**
 * Display formatting for dates, times, numbers and money, following the Style Guide
 * ("Content and language › Dates, numbers and money", "Date and time settings",
 * "Date formats", "Time formats", "Khmer 12-hour time").
 *
 * - Latin digits in both languages, comma thousands, dot decimals.
 * - Raw `Intl` output for `km` doesn't always match the guide (e.g. USD as `1,240.00$`),
 *   so numbers and money are formatted with fixed rules here, not per locale.
 * - Dates follow `DateSettings`: UI language, date format, time format and time zone.
 *   Never rely on the runtime's time zone: the server and the browser would disagree.
 * - Inputs are raw API values: numbers, and ISO 8601 strings, epoch milliseconds or Date
 *   objects for instants.
 *
 * In components use `useFormat()`, which binds the current language and the format settings
 * (`useFormatSettings()`).
 */

export type AppLocale = 'en' | 'km'

export type DateInput = string | number | Date

/**
 * Date formats. `MMM` is the month name; its length comes from the `monthName` setting.
 *
 * - `D MMM YYYY`   25 Dec 2026 / 25 December 2026 (default)
 * - `MMM D, YYYY`  Dec 25, 2026 / December 25, 2026
 * - `YYYY-MM-DD`   2026-12-25
 *
 * Only these: no day-month numbers (25/12/2026), no month-first numbers, no two-digit years.
 * Khmer shows every month-name format day first: `25 ធ្នូ 2026`.
 */
export const DATE_FORMATS = ['D MMM YYYY', 'MMM D, YYYY', 'YYYY-MM-DD'] as const
export type DateFormat = typeof DATE_FORMATS[number]

/** Month name length everywhere a month is named. */
export const MONTH_NAMES = ['short', 'long'] as const
export type MonthName = typeof MONTH_NAMES[number]

/** `24h` = 19:30 (default), `12h` = 7:30 PM (Khmer: 7:30 យប់). */
export const TIME_FORMATS = ['24h', '12h'] as const
export type TimeFormat = typeof TIME_FORMATS[number]

/** The parts a person can choose for themselves (web display only). */
export interface DisplayFormat {
  dateFormat: DateFormat
  /** `short` = Dec, `long` = December. Khmer has one form, so it looks the same either way. */
  monthName: MonthName
  timeFormat: TimeFormat
}

export interface FormatSettings extends DisplayFormat {
  /** IANA time zone, e.g. `Asia/Phnom_Penh`. A company setting only. */
  timeZone: string
}

export interface DateSettings extends FormatSettings {
  locale: AppLocale
}

/** Before sign-in, and until a company's own settings are loaded: 25 Dec 2026, 24-hour, Phnom Penh (UTC+7). */
export const DEFAULT_FORMAT_SETTINGS: Readonly<FormatSettings> = {
  dateFormat: 'D MMM YYYY',
  monthName: 'short',
  timeFormat: '24h',
  timeZone: 'Asia/Phnom_Penh',
}

export function isDateFormat(value: unknown): value is DateFormat {
  return (DATE_FORMATS as readonly unknown[]).includes(value)
}

export function isMonthName(value: unknown): value is MonthName {
  return (MONTH_NAMES as readonly unknown[]).includes(value)
}

export function isTimeFormat(value: unknown): value is TimeFormat {
  return (TIME_FORMATS as readonly unknown[]).includes(value)
}

export function isValidTimeZone(value: unknown): value is string {
  if (typeof value !== 'string' || !value) return false
  try {
    new Intl.DateTimeFormat('en', { timeZone: value })
    return true
  }
  catch {
    return false
  }
}

/** Fill gaps and drop invalid values, so a bad setting never breaks rendering. */
export function normalizeFormatSettings(value: Partial<FormatSettings> | null | undefined): FormatSettings {
  return {
    dateFormat: isDateFormat(value?.dateFormat) ? value.dateFormat : DEFAULT_FORMAT_SETTINGS.dateFormat,
    monthName: isMonthName(value?.monthName) ? value.monthName : DEFAULT_FORMAT_SETTINGS.monthName,
    timeFormat: isTimeFormat(value?.timeFormat) ? value.timeFormat : DEFAULT_FORMAT_SETTINGS.timeFormat,
    timeZone: isValidTimeZone(value?.timeZone) ? value.timeZone : DEFAULT_FORMAT_SETTINGS.timeZone,
  }
}

/** A person's own choices: only valid values are kept, missing ones follow the company. */
export function normalizeDisplayFormat(value: Partial<DisplayFormat> | null | undefined): Partial<DisplayFormat> {
  const out: Partial<DisplayFormat> = {}
  if (isDateFormat(value?.dateFormat)) out.dateFormat = value.dateFormat
  if (isMonthName(value?.monthName)) out.monthName = value.monthName
  if (isTimeFormat(value?.timeFormat)) out.timeFormat = value.timeFormat
  return out
}

const MINUS = '−'

// Khmer words live here because Chrome and Edge ship no Khmer locale data: there, Intl silently
// answers in English, while Node (SSR, tests) answers in Khmer. Never pass 'km' to Intl.
const KM_MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ']
const KM_NOW = 'ឥឡូវ'
const KM_YESTERDAY = 'ម្សិលមិញ'
const KM_AGO = { minute: 'នាទី\u200Bមុន', hour: 'ម៉ោង\u200Bមុន' }

/**
 * Khmer 12-hour day-part markers, used instead of AM/PM, by the hour they start at:
 * 00 អធ្រាត្រ · 01–04 ទៀបភ្លឺ · 05–11 ព្រឹក · 12 ថ្ងៃត្រង់ · 13–16 រសៀល · 17–18 ល្ងាច · 19–23 យប់.
 */
const KM_DAY_PARTS: ReadonlyArray<readonly [number, string]> = [
  [19, 'យប់'],
  [17, 'ល្ងាច'],
  [13, 'រសៀល'],
  [12, 'ថ្ងៃត្រង់'],
  [5, 'ព្រឹក'],
  [1, 'ទៀបភ្លឺ'],
  [0, 'អធ្រាត្រ'],
]

function khmerDayPart(hour: number): string {
  return KM_DAY_PARTS.find(([from]) => hour >= from)![1]
}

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

// en-US, not en-GB: en-GB abbreviates September as "Sept"; the guide uses three letters. Word
// order is built here from the date format, never taken from the locale.
function dateFormat(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `d|${JSON.stringify(options)}`
  let f = cache.get(key) as Intl.DateTimeFormat | undefined
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { numberingSystem: 'latn', ...options })
    cache.set(key, f)
  }
  return f
}

/** "5 min ago", "yesterday", "now". */
function relative(locale: AppLocale, amount: number, unit: 'second' | 'minute' | 'hour' | 'day'): string {
  if (locale === 'km') {
    if (unit === 'second') return KM_NOW
    if (unit === 'day') return KM_YESTERDAY
    return `${amount} ${KM_AGO[unit]}`
  }
  // en-GB here: en-US adds periods ("5 min. ago").
  let f = cache.get('r') as Intl.RelativeTimeFormat | undefined
  if (!f) {
    f = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto', style: 'short', numberingSystem: 'latn' })
    cache.set('r', f)
  }
  return f.format(-amount, unit)
}

/** Zero-padded calendar parts of an instant in a time zone. */
function dateParts(date: Date, timeZone: string) {
  const parts = dateFormat({ year: 'numeric', month: '2-digit', day: '2-digit', timeZone }).formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)?.value ?? ''
  return { day: get('day'), month: get('month'), year: get('year') }
}

/** Hour (0–23) and zero-padded minute of an instant in a time zone. */
function clockParts(date: Date, timeZone: string) {
  const parts = dateFormat({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)?.value ?? ''
  return { hour: Number(get('hour')), minute: get('minute') }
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

interface DayParts {
  /** Zero-padded: `05` */
  day: string
  /** Zero-padded: `03` */
  month: string
  year: string
  /** Month name in the UI language, at the chosen length: `Dec` / `December` / `ធ្នូ` */
  monthName: string
}

function partsOf(date: Date, s: DateSettings): DayParts {
  const { day, month, year } = dateParts(date, s.timeZone)
  const monthName = s.locale === 'km'
    ? KM_MONTHS[Number(month) - 1]!
    : dateFormat({ month: s.monthName, timeZone: s.timeZone }).format(date)
  return { day, month, year, monthName }
}

/** Day first or month first, for formats that name the month. Khmer is always day first. */
function monthFirst(s: DateSettings): boolean {
  return s.dateFormat === 'MMM D, YYYY' && s.locale === 'en'
}

/** Day and month, no year, month named: `25 Dec` · `Dec 25`. No leading zero on the day. */
function dayMonth(p: DayParts, s: DateSettings): string {
  const d = String(Number(p.day))
  return monthFirst(s) ? `${p.monthName} ${d}` : `${d} ${p.monthName}`
}

function fullDate(p: DayParts, s: DateSettings): string {
  if (s.dateFormat === 'YYYY-MM-DD') return `${p.year}-${p.month}-${p.day}`
  return monthFirst(s) ? `${dayMonth(p, s)}, ${p.year}` : `${dayMonth(p, s)} ${p.year}`
}

/**
 * Full date, always with the year:
 * `25 Dec 2026` · `Dec 25, 2026` · `25 December 2026` · `2026-12-25` · `25 ធ្នូ 2026`.
 */
export function formatDate(value: DateInput, s: DateSettings): string {
  return fullDate(partsOf(toDate(value), s), s)
}

/**
 * Chart axis labels only; everywhere else use formatDate. Drops the year for dates in the
 * current year (relative to `now`): `25 Dec` · `Dec 25` · `25 December`. YYYY-MM-DD and dates
 * from another year stay in full. If full dates crowd an axis, show fewer labels.
 */
export function formatAxisDate(value: DateInput, s: DateSettings, now: DateInput = new Date()): string {
  const p = partsOf(toDate(value), s)
  const sameYear = p.year === dateParts(toDate(now), s.timeZone).year
  return sameYear && s.dateFormat !== 'YYYY-MM-DD' ? dayMonth(p, s) : fullDate(p, s)
}

/**
 * Time in the chosen time format:
 * - 24-hour: `19:30` · `05:00` · `00:00` (two-digit hour), in both languages
 * - 12-hour: `7:30 PM` · `5:00 AM` · `12:00 AM` (no leading zero)
 * - Khmer 12-hour: `7:30 យប់`, a day-part marker instead of AM/PM
 */
export function formatTime(value: DateInput, s: DateSettings): string {
  const { hour, minute } = clockParts(toDate(value), s.timeZone)
  if (s.timeFormat === '24h') return `${String(hour).padStart(2, '0')}:${minute}`
  return `${hour % 12 || 12}:${minute} ${twelveHourMarker(hour, s.locale)}`
}

function twelveHourMarker(hour: number, locale: AppLocale): string {
  if (locale === 'km') return khmerDayPart(hour)
  return hour < 12 ? 'AM' : 'PM'
}

/** Chart axis hour labels: `08` (24-hour), `8 AM` (12-hour), `8 ព្រឹក` (Khmer 12-hour). */
export function formatAxisHour(value: DateInput, s: DateSettings): string {
  const { hour } = clockParts(toDate(value), s.timeZone)
  if (s.timeFormat === '24h') return String(hour).padStart(2, '0')
  return `${hour % 12 || 12} ${twelveHourMarker(hour, s.locale)}`
}

/** Date, comma, time: `25 Dec 2026, 19:30` · `Dec 25, 2026, 7:30 PM` · `25 ធ្នូ 2026, 7:30 យប់`. */
export function formatDateTime(value: DateInput, s: DateSettings): string {
  return `${formatDate(value, s)}, ${formatTime(value, s)}`
}

/**
 * Month-name formats collapse what the two ends share; en dash with no spaces within one
 * month, spaced otherwise:
 * - `25–27 Dec 2026` · `28 Nov – 25 Dec 2026` · `28 Dec 2026 – 2 Jan 2027`
 * - `Dec 25–27, 2026` · `Nov 28 – Dec 25, 2026` · `Dec 28, 2026 – Jan 2, 2027`
 * YYYY-MM-DD: both dates in full, `2026-12-25 – 2026-12-27`. Same day: a single date.
 */
export function formatDateRange(start: DateInput, end: DateInput, s: DateSettings): string {
  const a = partsOf(toDate(start), s)
  const b = partsOf(toDate(end), s)
  const sameYear = a.year === b.year
  const sameMonth = sameYear && a.month === b.month
  if (sameMonth && a.day === b.day) return fullDate(a, s)

  if (s.dateFormat === 'YYYY-MM-DD' || !sameYear) return `${fullDate(a, s)} – ${fullDate(b, s)}`

  const da = String(Number(a.day))
  const db = String(Number(b.day))
  if (monthFirst(s)) {
    return sameMonth
      ? `${a.monthName} ${da}–${db}, ${b.year}`
      : `${dayMonth(a, s)} – ${dayMonth(b, s)}, ${b.year}`
  }
  return sameMonth
    ? `${da}–${db} ${b.monthName} ${b.year}`
    : `${dayMonth(a, s)} – ${dayMonth(b, s)} ${b.year}`
}

/**
 * Activity feeds only, under 48 hours: `Now`, `5 min ago`, `3 hr ago`, `Yesterday, 14:20`.
 * Older values (or future ones) fall back to the absolute date and time.
 * Depends on the current time — render it client-side to avoid hydration mismatches.
 */
export function formatRelativeTime(value: DateInput, s: DateSettings, now: DateInput = new Date()): string {
  const date = toDate(value)
  const current = toDate(now)
  const seconds = Math.round((current.getTime() - date.getTime()) / 1000)
  if (seconds < 0 || seconds >= 48 * 3600) return formatDateTime(date, s)

  const dayKey = (d: Date) => Object.values(dateParts(d, s.timeZone)).join('-')
  const yesterday = new Date(current.getTime() - 24 * 3600 * 1000)

  let text: string
  if (seconds < 60) text = relative(s.locale, 0, 'second')
  else if (seconds < 3600) text = relative(s.locale, Math.floor(seconds / 60), 'minute')
  else if (dayKey(date) === dayKey(current)) text = relative(s.locale, Math.floor(seconds / 3600), 'hour')
  else if (dayKey(date) === dayKey(yesterday)) text = `${relative(s.locale, 1, 'day')}, ${formatTime(date, s)}`
  else return formatDateTime(date, s)

  return s.locale === 'en' ? capitalize(text) : text
}

/** `December 2026`: title of a calendar month. Always the full name, whatever the date format. */
export function formatMonthYear(day: string, locale: AppLocale): string {
  const p = partsOf(toDate(day), { ...DEFAULT_FORMAT_SETTINGS, locale, monthName: 'long', timeZone: 'UTC' })
  return `${p.monthName} ${p.year}`
}
