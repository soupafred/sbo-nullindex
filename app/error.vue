<script setup lang="ts">
import type { NuxtError } from '#app'

// Nuxt renders this in place of app.vue for any error. 404 is the Not Found page (Not Ready Yet
// for a site page that isn't built); other errors get a plain notice until the error page is
// designed.
const { error } = defineProps<{ error: NuxtError<{ sitePage?: SitePage }> }>()
useAppHead()
const { t } = useI18n()

// Error data may arrive serialized from the server.
const sitePage = computed(() => {
  let data = error.data
  if (typeof data === 'string') {
    try { data = JSON.parse(data) }
    catch { return undefined }
  }
  return data?.sitePage && data.sitePage in SITE_PAGES ? data.sitePage as SitePage : undefined
})
</script>

<template>
  <NotFoundPage
    v-if="error.statusCode === 404"
    :site-page="sitePage"
  />
  <main v-else>
    <p>{{ error.statusCode }}</p>
    <a href="/">{{ t('app.name') }}</a>
  </main>
</template>
