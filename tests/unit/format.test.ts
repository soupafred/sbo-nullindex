import { describe, expect, it, vi } from 'vitest'
import type { DateSettings } from '../../app/utils/format'
import {
  DEFAULT_FORMAT_SETTINGS,
  formatCompact,
  formatDate,
  formatDateRange,
  formatDateTime,
  formatMoney,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  formatRiel,
  formatShortDate,
  formatTime,
  formatUsd,
  isValidTimeZone,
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

describe('dates · guide default (D MMM YYYY)', () => {
  it('formats day month year in both languages with Latin digits', () => {
    expect(formatDate(EVENT, en)).toBe('13 Dec 2026')
    expect(formatDate(EVENT, km)).toBe('13 ធ្នូ 2026')
  })

  it('accepts epoch milliseconds and Date objects', () => {
    expect(formatDate(Date.parse(EVENT), en)).toBe('13 Dec 2026')
    expect(formatDate(new Date(EVENT), en)).toBe('13 Dec 2026')
  })

  it('drops the year in short dates only for the current year', () => {
    expect(formatShortDate(EVENT, en, '2026-06-01T00:00:00Z')).toBe('13 Dec')
    expect(formatShortDate(EVENT, km, '2026-06-01T00:00:00Z')).toBe('13 ធ្នូ')
    expect(formatShortDate(EVENT, en, '2027-02-01T00:00:00Z')).toBe('13 Dec 2026')
  })

  it('formats date and time with a 24-hour clock', () => {
    expect(formatTime(EVENT, en)).toBe('19:30')
    expect(formatDateTime(EVENT, en)).toBe('13 Dec 2026, 19:30')
    expect(formatDateTime(EVENT, km)).toBe('13 ធ្នូ 2026, 19:30')
  })

  it('formats ranges: no spaces within a month, spaced across months', () => {
    expect(formatDateRange('2026-12-13T05:00:00Z', '2026-12-15T05:00:00Z', en)).toBe('13–15 Dec 2026')
    expect(formatDateRange('2026-12-13T05:00:00Z', '2026-12-15T05:00:00Z', km)).toBe('13–15 ធ្នូ 2026')
    expect(formatDateRange('2026-11-28T05:00:00Z', '2026-12-13T05:00:00Z', en)).toBe('28 Nov – 13 Dec 2026')
    expect(formatDateRange('2026-12-28T05:00:00Z', '2027-01-02T05:00:00Z', en)).toBe('28 Dec 2026 – 2 Jan 2027')
    expect(formatDateRange('2026-12-13T02:00:00Z', '2026-12-13T09:00:00Z', en)).toBe('13 Dec 2026')
  })
})

describe('dates · company formats', () => {
  it('formats full dates in each format, same in both languages for numeric ones', () => {
    expect(formatDate(EVENT, withFormat('DD/MM/YYYY'))).toBe('13/12/2026')
    expect(formatDate(EVENT, withFormat('YYYY-MM-DD'))).toBe('2026-12-13')
    expect(formatDate(EVENT, withFormat('DD/MM/YYYY', km))).toBe('13/12/2026')
    expect(formatDate('2026-03-05T05:00:00Z', withFormat('DD/MM/YYYY'))).toBe('05/03/2026')
  })

  it('formats short dates without the year in the current year', () => {
    const now = '2026-06-01T00:00:00Z'
    expect(formatShortDate(EVENT, withFormat('DD/MM/YYYY'), now)).toBe('13/12')
    expect(formatShortDate(EVENT, withFormat('YYYY-MM-DD'), now)).toBe('2026-12-13')
    expect(formatShortDate(EVENT, withFormat('DD/MM/YYYY'), '2027-02-01T00:00:00Z')).toBe('13/12/2026')
  })

  it('formats date-time and ranges', () => {
    expect(formatDateTime(EVENT, withFormat('YYYY-MM-DD'))).toBe('2026-12-13, 19:30')
    expect(formatDateRange('2026-12-13T05:00:00Z', '2026-12-15T05:00:00Z', withFormat('DD/MM/YYYY'))).toBe('13/12/2026 – 15/12/2026')
  })
})

describe('dates · month first and month length', () => {
  const mdy = withFormat('MMM D, YYYY')
  const long = (base: DateSettings): DateSettings => ({ ...base, monthName: 'long' })
  const now = '2026-06-01T00:00:00Z'

  it('formats month-first named dates in English', () => {
    expect(formatDate('2026-12-21T05:00:00Z', mdy)).toBe('Dec 21, 2026')
    expect(formatDate('2026-12-21T05:00:00Z', long(mdy))).toBe('December 21, 2026')
    expect(formatShortDate(EVENT, mdy, now)).toBe('Dec 13')
    expect(formatDateTime(EVENT, long(mdy))).toBe('December 13, 2026, 19:30')
  })

  it('applies the month length to day-first dates too', () => {
    expect(formatDate(EVENT, long(en))).toBe('13 December 2026')
    expect(formatShortDate(EVENT, long(en), now)).toBe('13 December')
  })

  it('uses three-letter English abbreviations (Sep, not Sept)', () => {
    expect(formatDate('2026-09-05T05:00:00Z', en)).toBe('5 Sep 2026')
  })

  it('keeps Khmer day first, with its single month form', () => {
    expect(formatDate(EVENT, withFormat('MMM D, YYYY', km))).toBe('13 ធ្នូ 2026')
    expect(formatDate(EVENT, long(km))).toBe('13 ធ្នូ 2026')
  })

  it('collapses month-first ranges', () => {
    expect(formatDateRange('2026-12-13T05:00:00Z', '2026-12-15T05:00:00Z', mdy)).toBe('Dec 13–15, 2026')
    expect(formatDateRange('2026-11-28T05:00:00Z', '2026-12-13T05:00:00Z', mdy)).toBe('Nov 28 – Dec 13, 2026')
    expect(formatDateRange('2026-12-28T05:00:00Z', '2027-01-02T05:00:00Z', long(mdy))).toBe('December 28, 2026 – January 2, 2027')
    expect(formatDateRange('2026-12-13T05:00:00Z', '2026-12-15T05:00:00Z', long(en))).toBe('13–15 December 2026')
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
    expect(normalizeFormatSettings({ dateFormat: 'DD/MM/YYYY', monthName: 'long', timeZone: 'Asia/Bangkok' }))
      .toEqual({ dateFormat: 'DD/MM/YYYY', monthName: 'long', timeZone: 'Asia/Bangkok' })
    expect(normalizeFormatSettings({ monthName: 'tiny' as never }).monthName).toBe('short')
    // Numeric month-first isn't offered (Style Guide), so a stored value falls back to the default.
    expect(normalizeFormatSettings({ dateFormat: 'MM/DD/YYYY' as never, timeZone: 'Asia/Bangkok' }).dateFormat).toBe('D MMM YYYY')
    expect(normalizeFormatSettings({ dateFormat: 'nope' as never, timeZone: 'Mars/Base' })).toEqual(DEFAULT_FORMAT_SETTINGS)
    expect(normalizeFormatSettings(null)).toEqual(DEFAULT_FORMAT_SETTINGS)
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
  })

  it('falls back to the absolute date in the company format after 48 hours or for future times', () => {
    expect(formatRelativeTime('2026-12-10T12:30:00Z', en, now)).toBe('10 Dec 2026, 19:30')
    expect(formatRelativeTime('2026-12-14T12:30:00Z', en, now)).toBe('14 Dec 2026, 19:30')
    expect(formatRelativeTime('2026-12-10T12:30:00Z', withFormat('DD/MM/YYYY'), now)).toBe('10/12/2026, 19:30')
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
