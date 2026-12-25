import type { AppLocale, Currency, DateInput, DateSettings } from '~/utils/format'

/**
 * Format helpers bound to the current UI language and the date and time settings
 * (`useFormatSettings()`). Use this in components so every displayed number, date and amount
 * follows the Style Guide.
 *
 * By default dates follow the web display settings: the person's own date and time format if
 * they chose one, else the company's. Exports and emails must pass `{ company: true }`, so files
 * a company keeps as records always use the company's format. Times are always in the
 * company's time zone.
 */
export function useFormat({ company = false }: { company?: boolean } = {}) {
  const { locale } = useI18n()
  const formatSettings = useFormatSettings()
  const source = company ? formatSettings.company : formatSettings.settings

  // `timeZone` is only for calendar days stored without a zone ("2026-12-14"), read as UTC.
  const dates = (timeZone?: string): DateSettings => ({
    ...source.value,
    locale: locale.value as AppLocale,
    timeZone: timeZone && isValidTimeZone(timeZone) ? timeZone : source.value.timeZone,
  })

  return {
    number: formatNumber,
    compact: formatCompact,
    percent: formatPercent,
    usd: formatUsd,
    riel: formatRiel,
    money: (amount: number, currency: Currency) => formatMoney(amount, currency),
    date: (value: DateInput, timeZone?: string) => formatDate(value, dates(timeZone)),
    time: (value: DateInput) => formatTime(value, dates()),
    dateTime: (value: DateInput) => formatDateTime(value, dates()),
    dateRange: (start: DateInput, end: DateInput, timeZone?: string) => formatDateRange(start, end, dates(timeZone)),
    relativeTime: (value: DateInput) => formatRelativeTime(value, dates()),
    /** Chart axis labels only. */
    axisDate: (value: DateInput) => formatAxisDate(value, dates()),
    /** Chart axis labels only. */
    axisHour: (value: DateInput) => formatAxisHour(value, dates()),
  }
}
