/**
 * Reading and writing numbers in number fields. Latin digits only, with comma thousands and
 * dot decimals like everywhere else.
 */

/** True while `text` is a number or could become one ("", "-", "1,2", "12."). */
export function isNumberInput(text: string, decimals = 0): boolean {
  const fraction = decimals > 0 ? `(\\.[0-9]{0,${decimals}})?` : ''
  return new RegExp(`^-?[0-9,]*${fraction}$`).test(text.trim())
}

/** The number in `text`, or null when there is none yet. */
export function parseNumberInput(text: string, decimals = 0): number | null {
  if (!isNumberInput(text, decimals) || !/[0-9]/.test(text)) return null
  return Number(text.replace(/[,\s]/g, ''))
}

/** Text for the field: `1,240.00`. Negatives use a plain hyphen, so the text can be edited. */
export function formatNumberInput(value: number, decimals = 0): string {
  return value.toLocaleString('en-US', { numberingSystem: 'latn', minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

/** True when `text` has digits from another script, e.g. Khmer ០–៩. */
export function hasOtherDigits(text: string): boolean {
  return /(?![0-9])\p{Nd}/u.test(text)
}
