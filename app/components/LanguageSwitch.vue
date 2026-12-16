<script setup lang="ts">
const { locale, locales, setLocale, t } = useI18n()
const options = computed(() => locales.value.map(l => ({ value: l.code, label: l.name ?? l.code, lang: l.language })))
</script>

<template>
  <UiSegmented
    :model-value="locale"
    :label="t('preferences.language')"
    :options="options"
    @update:model-value="setLocale"
  />
</template>
