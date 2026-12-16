import { fileURLToPath } from 'node:url'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/fonts', '@nuxt/icon/module', '@nuxt/image', '@nuxt/test-utils/module', '@nuxt/devtools', '@pinia/nuxt', '@nuxtjs/i18n'],
  devtools: { enabled: true },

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
      // Google sign-in button label only.
      { name: 'Google Sans Flex', provider: 'google', weights: [500], styles: ['normal'], subsets: ['latin'] },
      { name: 'Kantumruy Pro', provider: 'google', global: true, weights: [400, 500, 600], styles: ['normal'], subsets: ['khmer'] },
    ],
  },

  // English and Khmer. The language is a preference (cookie), not part of the URL:
  // first visit follows the browser language, falling back to English.
  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'en',
    locales: [
      { code: 'en', language: 'en', name: 'English', file: 'en.json' },
      { code: 'km', language: 'km', name: 'ខ្មែរ', file: 'km.json' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'locale',
      fallbackLocale: 'en',
    },
  },

  // Lucide (product UI) and Pixelarticons (retro accents), installed locally.
  // Icons named in app code (incl. utils/icons.ts) are bundled into the client,
  // so nothing is fetched at runtime.
  icon: {
    serverBundle: { collections: ['lucide', 'pixelarticons'] },
    clientBundle: {
      scan: { globInclude: ['app/**/*.{vue,ts}'] },
    },
  },
})
