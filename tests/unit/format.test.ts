import { describe, expect, it, vi } from 'vitest'
import type { DateSettings } from '../../app/utils/format'
import {
  DEFAULT_FORMAT_SETTINGS,
  formatCompact,
  formatAxisDate,
  formatAxisHour,
  formatDate,
  formatDateRange,
  formatDateTime,
  formatMoney,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  formatRiel,
  formatTime,
  formatUsd,
  isValidTimeZone,
  normalizeDisplayFormat,
  normalizeFormatSettings,
} from '../../app/utils/format'

// Expectations come from the Style Guide's "Dates, numbers and money" table.
// 13 Dec 2026, 19:30 in Phnom Penh (UTC+7).
const EVENT = '2026-12-13T12:30:00Z'

const en: DateSettings = { locale: 'en', ...DEFAULT_FORMAT_SETTINGS }
const km: DateSettings = { locale: 'km', ...DEFAULT_FORMAT_SETTINGS }
const withFormat = (dateFormat: DateSettings['dateFormat'], base = en): DateSettings => ({ ...base, dateFormat })

describe('numbers', () => {
  it('uses comma thousands, dot decimals, Latin digits', () => {
    expect(formatNumber(1284)).toBe('1,284')
    expect(formatNumber(12.5)).toBe('12.5')
    expect(formatNumber(-1284)).toBe('−1,284')
  })

  it('compacts for axes and tiles', () => {
    expect(formatCompact(12400)).toBe('12.4K')
    expect(formatCompact(1_200_000)).toBe('1.2M')
    expect(formatCompact(950)).toBe('950')
  })

  it('formats percent with at most one decimal and no space', () => {
    expect(formatPercent(0.125)).toBe('12.5%')
    expect(formatPercent(0.1234)).toBe('12.3%')
  })

  it('shows the sign for changes', () => {
    expect(formatPercent(0.082, { signed: true })).toBe('+8.2%')
    expect(formatPercent(-0.031, { signed: true })).toBe('−3.1%')
    expect(formatPercent(0, { signed: true })).toBe('0%')
  })
})

describe('money', () => {
  it('formats USD with 2 decimals, symbol first, minus before the symbol', () => {
    expect(formatUsd(1240)).toBe('$1,240.00')
    expect(formatUsd(-45)).toBe('−$45.00')
  })

  it('formats riel with no decimals and the symbol after, no space', () => {
    expect(formatRiel(5_000_000)).toBe('5,000,000៛')
    expect(formatRiel(4999.6)).toBe('5,000៛')
  })

  it('picks the format by currency', () => {
    expect(formatMoney(1240, 'USD')).toBe('$1,240.00')
    expect(formatMoney(5_000_000, 'KHR')).toBe('5,000,000៛')
  })
})

describe('dates · guide default (D MMM YYYY, 24-hour)', () => {
  it('formats day month year in both languages with Latin digits', () => {
    expect(formatDate(EVENT, en)).toBe('13 Dec 2026')
    expect(formatDate(EVENT, km)).toBe('13 ធ្នូ 2026')
  })

  it('drops the leading zero on the day', () => {
    expect(formatDate('2027-01-03T00:00:00Z', en)).toBe('3 Jan 2027')
  })

  it('accepts epoch milliseconds and Date objects', () => {
    expect(formatDate(Date.parse(EVENT), en)).toBe('13 Dec 2026')
    expect(formatDate(new Date(EVENT), en)).toBe('13 Dec 2026')
  })

  it('formats date and time with a comma and a 24-hour clock', () => {
    expect(formatTime(EVENT, en)).toBe('19:30')
    expect(formatTime('2027-01-02T22:00:00Z', en)).toBe('05:00')
    expect(formatTime('2026-12-13T17:00:00Z', en)).toBe('00:00')
    expect(formatDateTime(EVENT, en)).toBe('13 Dec 2026, 19:30')
    expect(formatDateTime(EVENT, km)).toBe('13 ធ្នូ 2026, 19:30')
  })

  it('formats ranges: no spaces within a month, spaced across months', () => {
    expect(formatDateRange('2026-12-13T05:00:00Z', '2026-12-15T05:00:00Z', en)).toBe('13–15 Dec 2026')
    expect(formatDateRange('2026-12-13T05:00:00Z', '2026-12-15T05:00:00Z', km)).toBe('13–15 ធ្នូ 2026')
    expect(formatDateRange('2026-11-28T05:00:00Z', '2026-12-25T05:00:00Z', en)).toBe('28 Nov – 25 Dec 2026')
    expect(formatDateRange('2026-12-28T05:00:00Z', '2027-01-02T05:00:00Z', en)).toBe('28 Dec 2026 – 2 Jan 2027')
    expect(formatDateRange('2026-12-13T02:00:00Z', '2026-12-13T09:00:00Z', en)).toBe('13 Dec 2026')
  })
})

describe('dates · YYYY-MM-DD', () => {
  const iso = withFormat('YYYY-MM-DD')

  it('is the same in both languages, with two-digit month and day', () => {
    expect(formatDate(EVENT, iso)).toBe('2026-12-13')
    expect(formatDate(EVENT, withFormat('YYYY-MM-DD', km))).toBe('2026-12-13')
    expect(formatDate('2026-03-05T05:00:00Z', iso)).toBe('2026-03-05')
  })

  it('formats date-time and ranges with both dates in full', () => {
    expect(formatDateTime(EVENT, iso)).toBe('2026-12-13, 19:30')
    expect(formatDateRange('2026-12-25T05:00:00Z', '2026-12-27T05:00:00Z', iso)).toBe('2026-12-25 – 2026-12-27')
  })
})

describe('dates · month first and month length', () => {
  const mdy = withFormat('MMM D, YYYY')
  const long = (base: DateSettings): DateSettings => ({ ...base, monthName: 'long' })

  it('formats month-first named dates in English', () => {
    expect(formatDate('2026-12-21T05:00:00Z', mdy)).toBe('Dec 21, 2026')
    expect(formatDate('2026-12-21T05:00:00Z', long(mdy))).toBe('December 21, 2026')
    expect(formatDateTime(EVENT, long(mdy))).toBe('December 13, 2026, 19:30')
  })

  it('applies the month length to day-first dates too', () => {
    expect(formatDate(EVENT, long(en))).toBe('13 December 2026')
  })

  it('uses three-letter English abbreviations (Sep, not Sept)', () => {
    expect(formatDate('2026-09-05T05:00:00Z', en)).toBe('5 Sep 2026')
  })

  it('keeps Khmer day first, with its single month form', () => {
    expect(formatDate(EVENT, withFormat('MMM D, YYYY', km))).toBe('13 ធ្នូ 2026')
    expect(formatDate(EVENT, long(km))).toBe('13 ធ្នូ 2026')
  })

  it('collapses month-first ranges', () => {
    expect(formatDateRange('2026-12-25T05:00:00Z', '2026-12-27T05:00:00Z', mdy)).toBe('Dec 25–27, 2026')
    expect(formatDateRange('2026-11-28T05:00:00Z', '2026-12-25T05:00:00Z', mdy)).toBe('Nov 28 – Dec 25, 2026')
    expect(formatDateRange('2026-12-28T05:00:00Z', '2027-01-02T05:00:00Z', long(mdy))).toBe('December 28, 2026 – January 2, 2027')
    expect(formatDateRange('2026-12-13T05:00:00Z', '2026-12-15T05:00:00Z', long(en))).toBe('13–15 December 2026')
  })

  it('fits the longest form', () => {
    const twelve: DateSettings = { ...long(mdy), timeFormat: '12h' }
    expect(formatDateTime('2026-09-28T05:30:00Z', twelve)).toBe('September 28, 2026, 12:30 PM')
  })
})

describe('time · 12-hour', () => {
  const en12: DateSettings = { ...en, timeFormat: '12h' }
  const km12: DateSettings = { ...km, timeFormat: '12h' }
  // Phnom Penh hour → UTC instant on 13 Dec 2026.
  const at = (hour: number, minute = 0) => new Date(Date.UTC(2026, 11, 13, hour - 7, minute))

  it('uses no leading zero, a space and AM/PM in English', () => {
    expect(formatTime(EVENT, en12)).toBe('7:30 PM')
    expect(formatTime(at(5), en12)).toBe('5:00 AM')
    expect(formatTime(at(0), en12)).toBe('12:00 AM')
    expect(formatTime(at(12), en12)).toBe('12:00 PM')
    expect(formatDateTime(EVENT, { ...en12, dateFormat: 'MMM D, YYYY' })).toBe('Dec 13, 2026, 7:30 PM')
  })

  it('uses the Khmer day-part markers instead of AM/PM', () => {
    expect(formatDateTime(EVENT, km12)).toBe('13 ធ្នូ 2026, 7:30 យប់')
    const markers = [
      [0, '12:00 អធ្រាត្រ'], [0.98, '12:59 អធ្រាត្រ'],
      [1, '1:00 ទៀបភ្លឺ'], [4.98, '4:59 ទៀបភ្លឺ'],
      [5, '5:00 ព្រឹក'], [11.98, '11:59 ព្រឹក'],
      [12, '12:00 ថ្ងៃត្រង់'], [12.98, '12:59 ថ្ងៃត្រង់'],
      [13, '1:00 រសៀល'], [16.98, '4:59 រសៀល'],
      [17, '5:00 ល្ងាច'], [18.98, '6:59 ល្ងាច'],
      [19, '7:00 យប់'], [23.98, '11:59 យប់'],
    ] as const
    for (const [hour, expected] of markers) {
      expect(formatTime(at(Math.floor(hour), Math.round((hour % 1) * 60.2)), km12)).toBe(expected)
    }
  })

  it('has no marker in Khmer 24-hour time', () => {
    expect(formatTime(EVENT, km)).toBe('19:30')
  })
})

describe('chart axes', () => {
  const now = '2026-06-01T00:00:00Z'

  it('drops the year only on axis dates in the current year', () => {
    expect(formatAxisDate(EVENT, en, now)).toBe('13 Dec')
    expect(formatAxisDate(EVENT, km, now)).toBe('13 ធ្នូ')
    expect(formatAxisDate(EVENT, withFormat('MMM D, YYYY'), now)).toBe('Dec 13')
    expect(formatAxisDate(EVENT, { ...en, monthName: 'long' }, now)).toBe('13 December')
    expect(formatAxisDate(EVENT, en, '2027-02-01T00:00:00Z')).toBe('13 Dec 2026')
    expect(formatAxisDate(EVENT, withFormat('YYYY-MM-DD'), now)).toBe('2026-12-13')
  })

  it('labels hours by the time format', () => {
    const eight = '2026-12-13T01:00:00Z' // 08:00 in Phnom Penh
    expect(formatAxisHour(eight, en)).toBe('08')
    expect(formatAxisHour(eight, { ...en, timeFormat: '12h' })).toBe('8 AM')
    expect(formatAxisHour(eight, { ...km, timeFormat: '12h' })).toBe('8 ព្រឹក')
    expect(formatAxisHour(eight, km)).toBe('08')
  })
})

describe('time zones', () => {
  it('uses the settings time zone, not the runtime zone', () => {
    // 23:30 UTC on 12 Dec is already 13 Dec in Phnom Penh.
    expect(formatDate('2026-12-12T23:30:00Z', en)).toBe('13 Dec 2026')
    expect(formatDate('2026-12-12T23:30:00Z', { ...en, timeZone: 'UTC' })).toBe('12 Dec 2026')
    expect(formatDateTime(EVENT, { ...en, timeZone: 'Asia/Tokyo' })).toBe('13 Dec 2026, 21:30')
    expect(formatDate('2026-12-12T23:30:00Z', { ...withFormat('YYYY-MM-DD'), timeZone: 'UTC' })).toBe('2026-12-12')
  })

  it('validates time zones and normalizes settings', () => {
    expect(isValidTimeZone('Asia/Phnom_Penh')).toBe(true)
    expect(isValidTimeZone('Mars/Base')).toBe(false)
    expect(isValidTimeZone('')).toBe(false)
    expect(normalizeFormatSettings({ dateFormat: 'YYYY-MM-DD', monthName: 'long', timeFormat: '12h', timeZone: 'Asia/Bangkok' }))
      .toEqual({ dateFormat: 'YYYY-MM-DD', monthName: 'long', timeFormat: '12h', timeZone: 'Asia/Bangkok' })
    expect(normalizeFormatSettings({ monthName: 'tiny' as never }).monthName).toBe('short')
    expect(normalizeFormatSettings({ timeFormat: 'h12' as never }).timeFormat).toBe('24h')
    // Formats the guide doesn't offer fall back to the default.
    expect(normalizeFormatSettings({ dateFormat: 'DD/MM/YYYY' as never }).dateFormat).toBe('D MMM YYYY')
    expect(normalizeFormatSettings({ dateFormat: 'MM/DD/YYYY' as never }).dateFormat).toBe('D MMM YYYY')
    expect(normalizeFormatSettings({ dateFormat: 'nope' as never, timeZone: 'Mars/Base' })).toEqual(DEFAULT_FORMAT_SETTINGS)
    expect(normalizeFormatSettings(null)).toEqual(DEFAULT_FORMAT_SETTINGS)
  })

  it('keeps only valid personal choices', () => {
    expect(normalizeDisplayFormat({ dateFormat: 'MMM D, YYYY', timeFormat: 'nope' as never })).toEqual({ dateFormat: 'MMM D, YYYY' })
    expect(normalizeDisplayFormat(null)).toEqual({})
  })
})

describe('relative time', () => {
  const now = '2026-12-13T12:30:00Z' // 19:30 in Phnom Penh

  it('shows minutes and hours today', () => {
    expect(formatRelativeTime('2026-12-13T12:30:00Z', en, now)).toBe('Now')
    expect(formatRelativeTime('2026-12-13T12:25:00Z', en, now)).toBe('5 min ago')
    expect(formatRelativeTime('2026-12-13T09:30:00Z', en, now)).toBe('3 hr ago')
    expect(formatRelativeTime('2026-12-13T12:25:00Z', km, now)).toBe('5 នាទី​មុន')
  })

  it('shows yesterday with the time', () => {
    // 14:20 yesterday in Phnom Penh
    expect(formatRelativeTime('2026-12-12T07:20:00Z', en, now)).toBe('Yesterday, 14:20')
    expect(formatRelativeTime('2026-12-12T07:20:00Z', km, now)).toBe('ម្សិលមិញ, 14:20')
    expect(formatRelativeTime('2026-12-12T07:20:00Z', { ...en, timeFormat: '12h' }, now)).toBe('Yesterday, 2:20 PM')
  })

  it('falls back to the absolute date and time after 48 hours or for future times', () => {
    expect(formatRelativeTime('2026-12-10T12:30:00Z', en, now)).toBe('10 Dec 2026, 19:30')
    expect(formatRelativeTime('2026-12-14T12:30:00Z', en, now)).toBe('14 Dec 2026, 19:30')
    expect(formatRelativeTime('2026-12-10T12:30:00Z', withFormat('YYYY-MM-DD'), now)).toBe('2026-12-10, 19:30')
  })
})

describe('Khmer without browser support', () => {
  it('never asks Intl for Khmer, which Chrome and Edge do not have', () => {
    const spies = [vi.spyOn(Intl, 'DateTimeFormat'), vi.spyOn(Intl, 'RelativeTimeFormat'), vi.spyOn(Intl, 'NumberFormat')]
    const s = { ...km, timeZone: 'Asia/Tokyo' }
    expect(formatDateTime(EVENT, s)).toContain('ធ្នូ')
    formatRelativeTime('2026-12-13T12:25:00Z', s, '2026-12-13T12:30:00Z')
    for (const spy of spies) {
      for (const [locale] of spy.mock.calls) expect(String(locale)).not.toMatch(/^km/)
      spy.mockRestore()
    }
  })
})
