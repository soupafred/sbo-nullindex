import type { DisplayFormat, FormatSettings } from '~/utils/format'

/**
 * Date and time settings (Style Guide › Date and time settings).
 *
 * - The company sets a date format, time format and time zone. Exports and emails always
 *   use these (`company`), and so does anyone who hasn't chosen their own.
 * - A person may choose their own date and time format (`userFormat`), for web display only.
 * - The time zone is a company setting only: everyone sees times in the company's zone.
 * - Before sign-in, and until the company is loaded, the defaults apply.
 *
 * `settings` is what the web shows (personal choices over the company's); `useFormat()`
 * reads it. Call `setFormatSettings(company.settings)` when a company loads and
 * `setUserFormat(user.preferences)` when the person's choices load; invalid values are
 * dropped (company values fall back to the defaults).
 */
export function useFormatSettings() {
  const company = useState<FormatSettings>('format-settings', () => ({ ...DEFAULT_FORMAT_SETTINGS }))
  const userFormat = useState<Partial<DisplayFormat>>('format-user', () => ({}))

  const settings = computed<FormatSettings>(() => ({ ...company.value, ...userFormat.value }))

  function setFormatSettings(value: Partial<FormatSettings> | null | undefined) {
    company.value = normalizeFormatSettings(value)
  }

  function setUserFormat(value: Partial<DisplayFormat> | null | undefined) {
    userFormat.value = normalizeDisplayFormat(value)
  }

  return {
    settings,
    company: readonly(company),
    userFormat: readonly(userFormat),
    setFormatSettings,
    setUserFormat,
  }
}
