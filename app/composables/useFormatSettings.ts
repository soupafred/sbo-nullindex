import type { FormatSettings } from '~/utils/format'

/**
 * The active company's date format and time zone — the single source every displayed date
 * reads from (via `useFormat()`), so a company's reports stay consistent for all its
 * operators.
 *
 * Until company settings come from the API, this holds DEFAULT_FORMAT_SETTINGS.
 * When a company is loaded, call `setFormatSettings(company.settings)`; invalid or
 * missing values fall back to the defaults.
 */
export function useFormatSettings() {
  const settings = useState<FormatSettings>('format-settings', () => ({ ...DEFAULT_FORMAT_SETTINGS }))

  function setFormatSettings(value: Partial<FormatSettings> | null | undefined) {
    settings.value = normalizeFormatSettings(value)
  }

  return { settings: readonly(settings), setFormatSettings }
}
