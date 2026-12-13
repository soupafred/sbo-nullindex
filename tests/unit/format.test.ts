import { describe, expect, it } from 'vitest'
import {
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
} from '../../app/utils/format'

// Expectations come from the Style Guide's "Dates, numbers and money" table.
// 13 Dec 2026, 19:30 in Phnom Penh (UTC+7).
const EVENT = '2026-12-13T12:30:00Z'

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

describe('dates', () => {
  it('formats day month year in both languages with Latin digits', () => {
    expect(formatDate(EVENT, 'en')).toBe('13 Dec 2026')
    expect(formatDate(EVENT, 'km')).toBe('13 ធ្នូ 2026')
  })

  it('uses the given time zone, not the runtime zone', () => {
    // 23:30 UTC on 12 Dec is already 13 Dec in Phnom Penh.
    expect(formatDate('2026-12-12T23:30:00Z', 'en')).toBe('13 Dec 2026')
    expect(formatDate('2026-12-12T23:30:00Z', 'en', 'UTC')).toBe('12 Dec 2026')
  })

  it('drops the year in short dates only for the current year', () => {
    expect(formatShortDate(EVENT, 'en', undefined, '2026-06-01T00:00:00Z')).toBe('13 Dec')
    expect(formatShortDate(EVENT, 'km', undefined, '2026-06-01T00:00:00Z')).toBe('13 ធ្នូ')
    expect(formatShortDate(EVENT, 'en', undefined, '2027-02-01T00:00:00Z')).toBe('13 Dec 2026')
  })

  it('formats date and time with a 24-hour clock', () => {
    expect(formatTime(EVENT, 'en')).toBe('19:30')
    expect(formatDateTime(EVENT, 'en')).toBe('13 Dec 2026, 19:30')
    expect(formatDateTime(EVENT, 'km')).toBe('13 ធ្នូ 2026, 19:30')
  })

  it('formats ranges: no spaces within a month, spaced across months', () => {
    expect(formatDateRange('2026-12-13T05:00:00Z', '2026-12-15T05:00:00Z', 'en')).toBe('13–15 Dec 2026')
    expect(formatDateRange('2026-12-13T05:00:00Z', '2026-12-15T05:00:00Z', 'km')).toBe('13–15 ធ្នូ 2026')
    expect(formatDateRange('2026-11-28T05:00:00Z', '2026-12-13T05:00:00Z', 'en')).toBe('28 Nov – 13 Dec 2026')
    expect(formatDateRange('2026-12-28T05:00:00Z', '2027-01-02T05:00:00Z', 'en')).toBe('28 Dec 2026 – 2 Jan 2027')
  })
})

describe('relative time', () => {
  const now = '2026-12-13T12:30:00Z' // 19:30 in Phnom Penh

  it('shows minutes and hours today', () => {
    expect(formatRelativeTime('2026-12-13T12:30:00Z', 'en', undefined, now)).toBe('Now')
    expect(formatRelativeTime('2026-12-13T12:25:00Z', 'en', undefined, now)).toBe('5 min ago')
    expect(formatRelativeTime('2026-12-13T09:30:00Z', 'en', undefined, now)).toBe('3 hr ago')
    expect(formatRelativeTime('2026-12-13T12:25:00Z', 'km', undefined, now)).toBe('5 នាទី​មុន')
  })

  it('shows yesterday with the time', () => {
    // 14:20 yesterday in Phnom Penh
    expect(formatRelativeTime('2026-12-12T07:20:00Z', 'en', undefined, now)).toBe('Yesterday, 14:20')
    expect(formatRelativeTime('2026-12-12T07:20:00Z', 'km', undefined, now)).toBe('ម្សិលមិញ, 14:20')
  })

  it('falls back to the absolute date after 48 hours or for future times', () => {
    expect(formatRelativeTime('2026-12-10T12:30:00Z', 'en', undefined, now)).toBe('10 Dec 2026, 19:30')
    expect(formatRelativeTime('2026-12-14T12:30:00Z', 'en', undefined, now)).toBe('14 Dec 2026, 19:30')
  })
})
