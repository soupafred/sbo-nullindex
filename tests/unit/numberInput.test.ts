import { describe, expect, it } from 'vitest'
import { formatNumberInput, hasOtherDigits, isNumberInput, parseNumberInput } from '../../app/utils/numberInput'

describe('number input', () => {
  it('allows a number while it is being typed', () => {
    for (const text of ['', '-', '12', '1,240', '12.', '12.50', ' 7 ']) expect(isNumberInput(text, 2), text).toBe(true)
    for (const text of ['១២', 'abc', '1.2.3', '12.505', '$5', '1e3']) expect(isNumberInput(text, 2), text).toBe(false)
    expect(isNumberInput('12.5')).toBe(false)
  })

  it('parses', () => {
    expect(parseNumberInput('1,240.50', 2)).toBe(1240.5)
    expect(parseNumberInput('-5.00', 2)).toBe(-5)
    expect(parseNumberInput('-')).toBeNull()
    expect(parseNumberInput('')).toBeNull()
  })

  it('formats', () => {
    expect(formatNumberInput(1240.5, 2)).toBe('1,240.50')
    expect(formatNumberInput(-5, 2)).toBe('-5.00')
    expect(formatNumberInput(300)).toBe('300')
  })

  it('recognizes digits from other scripts', () => {
    expect(hasOtherDigits('1២')).toBe(true)
    expect(hasOtherDigits('12a')).toBe(false)
  })
})
