import type { UseFetchOptions } from 'nuxt/app'

/**
 * `useFetch` bound to the app's API client (`$api`).
 * Use in pages/components for data that renders; use `useNuxtApp().$api(...)` directly
 * for actions (create, update, delete) triggered by the user.
 */
export function useApi<T>(
  url: string | (() => string),
  options?: UseFetchOptions<T>,
) {
  return useFetch(url, {
    ...options,
    $fetch: useNuxtApp().$api as typeof $fetch,
  })
}
