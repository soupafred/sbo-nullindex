export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const
export type ThemePreference = typeof THEME_PREFERENCES[number]

/**
 * Theme preference: follow the OS ('system', default) or force light/dark.
 * Stored in a cookie so the server renders `<html data-theme>` on the first paint —
 * no flash. 'system' needs no attribute: tokens.css follows prefers-color-scheme.
 */
export function useTheme() {
  // No default value: the cookie is only written once the person picks a theme.
  const cookie = useCookie<string | null | undefined>('theme', {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })

  const theme = computed<ThemePreference>({
    get: () => (THEME_PREFERENCES as readonly string[]).includes(cookie.value ?? '')
      ? cookie.value as ThemePreference
      : 'system',
    // Back to 'system' clears the cookie.
    set: (value) => { cookie.value = value === 'system' ? null : value },
  })

  return { theme }
}
