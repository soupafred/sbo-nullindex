import type { AppLocale, Currency, DateInput } from '~/utils/format'

/**
 * Format helpers bound to the current UI language. Use this in components so every
 * displayed number, date and amount follows the Style Guide.
 *
 * Time zone defaults to APP_TIME_ZONE; pass the event's zone when it has one.
 */
export function useFormat() {
  const { locale } = useI18n()
  const current = () => locale.value as AppLocale

  return {
    number: formatNumber,
    compact: formatCompact,
    percent: formatPercent,
    usd: formatUsd,
    riel: formatRiel,
    money: (amount: number, currency: Currency) => formatMoney(amount, currency),
    date: (value: DateInput, timeZone?: string) => formatDate(value, current(), timeZone),
    shortDate: (value: DateInput, timeZone?: string) => formatShortDate(value, current(), timeZone),
    time: (value: DateInput, timeZone?: string) => formatTime(value, current(), timeZone),
    dateTime: (value: DateInput, timeZone?: string) => formatDateTime(value, current(), timeZone),
    dateRange: (start: DateInput, end: DateInput, timeZone?: string) => formatDateRange(start, end, current(), timeZone),
    relativeTime: (value: DateInput, timeZone?: string) => formatRelativeTime(value, current(), timeZone),
  }
}
