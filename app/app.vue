<script setup lang="ts">
const { t } = useI18n()
const localeHead = useLocaleHead()
const { theme } = useTheme()

useHead({
  htmlAttrs: {
    // lang follows the UI language (en / km) for screen readers and Khmer shaping.
    'lang': () => localeHead.value.htmlAttrs.lang,
    // 'system' leaves the attribute off so CSS follows the OS setting.
    'data-theme': () => theme.value === 'system' ? undefined : theme.value,
  },
  titleTemplate: title => title ? `${title} · ${t('app.name')}` : t('app.name'),
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <UiToastRegion />
</template>
