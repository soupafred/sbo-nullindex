<script setup lang="ts">
import type { NuxtError } from '#app'

// Nuxt renders this in place of app.vue for any error. 404 is the Not Found page; other errors
// get a plain notice until the error page is designed.
const { error } = defineProps<{ error: NuxtError }>()
useAppHead()
const { t } = useI18n()
</script>

<template>
  <NotFoundPage v-if="error.statusCode === 404" />
  <main v-else>
    <p>{{ error.statusCode }}</p>
    <a href="/">{{ t('app.name') }}</a>
  </main>
</template>
