import { fileURLToPath } from 'node:url'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/fonts', '@nuxt/icon/module', '@nuxt/image', '@nuxt/test-utils/module', '@nuxt/devtools', '@pinia/nuxt'],
  devtools: { enabled: true },

  runtimeConfig: {
    public: {
      // Where the app sends API requests. Override at runtime with NUXT_PUBLIC_API_BASE
      // (e.g. https://api.example.com) once the real backend exists.
      apiBase: '/api',
    },
  },
  compatibilityDate: '2025-07-15',

  // Mock API (server/mock/api/** → /api/**) is served in `nuxt dev` only,
  // so it never ships in a production build.
  $development: {
    nitro: {
      scanDirs: [fileURLToPath(new URL('./server/mock', import.meta.url))],
    },
  },
})
