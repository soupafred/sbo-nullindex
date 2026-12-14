import type { AppLocale, Currency, DateInput, DateSettings } from '~/utils/format'

/**
 * Format helpers bound to the current UI language and the company's format settings
 * (date format + time zone, from `useFormatSettings()`). Use this in components so every
 * displayed number, date and amount follows the Style Guide and the company preference.
 *
 * Date helpers take an optional `timeZone` for values that belong to somewhere else
 * (e.g. an event's own time zone); otherwise the company's zone is used.
 */
export function useFormat() {
  const { locale } = useI18n()
  const { settings } = useFormatSettings()

  const dates = (timeZone?: string): DateSettings => ({
    locale: locale.value as AppLocale,
    dateFormat: settings.value.dateFormat,
    monthName: settings.value.monthName,
    timeZone: timeZone && isValidTimeZone(timeZone) ? timeZone : settings.value.timeZone,
  })

  return {
    number: formatNumber,
    compact: formatCompact,
    percent: formatPercent,
    usd: formatUsd,
    riel: formatRiel,
    money: (amount: number, currency: Currency) => formatMoney(amount, currency),
    date: (value: DateInput, timeZone?: string) => formatDate(value, dates(timeZone)),
    shortDate: (value: DateInput, timeZone?: string) => formatShortDate(value, dates(timeZone)),
    time: (value: DateInput, timeZone?: string) => formatTime(value, dates(timeZone)),
    dateTime: (value: DateInput, timeZone?: string) => formatDateTime(value, dates(timeZone)),
    dateRange: (start: DateInput, end: DateInput, timeZone?: string) => formatDateRange(start, end, dates(timeZone)),
    relativeTime: (value: DateInput, timeZone?: string) => formatRelativeTime(value, dates(timeZone)),
  }
}
