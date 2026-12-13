import { fileURLToPath } from 'node:url'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/fonts', '@nuxt/icon/module', '@nuxt/image', '@nuxt/test-utils/module', '@nuxt/devtools', '@pinia/nuxt'],
  devtools: { enabled: true },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
    },
  },

  // Design tokens, typography and base styles (Style Guide v0.1).
  css: ['~/assets/css/main.css'],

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

  // Self-hosted at build time from Google Fonts. Kantumruy Pro only carries the Khmer
  // subset, so browsers download it only when Khmer text is on the page.
  fonts: {
    families: [
      { name: 'Inter', provider: 'google', weights: [400, 500, 600], styles: ['normal'], subsets: ['latin', 'latin-ext'] },
      { name: 'DM Mono', provider: 'google', weights: [400, 500], styles: ['normal'], subsets: ['latin', 'latin-ext'] },
      { name: 'Kantumruy Pro', provider: 'google', global: true, weights: [400, 500, 600], styles: ['normal'], subsets: ['khmer'] },
    ],
  },
})
