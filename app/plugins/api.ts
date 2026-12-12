// Single HTTP client for the backend API, available as `useNuxtApp().$api`.
// Shared request concerns (auth header, error handling) belong here once defined.
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()

  const api = $fetch.create({
    baseURL: config.public.apiBase,
  })

  return {
    provide: { api },
  }
})
