<script setup lang="ts">
/*
 * Language switch (design system › Auth). English / Khmer on pages without the app shell
 * (sign in, company picker). A raised track with a border; the active language has the
 * soft accent fill and a semibold label. Each name is shown in its own language.
 * Built on the segmented control, so it keeps its radio-group keyboard behavior.
 */
const { locale, locales, setLocale, t } = useI18n()
const options = computed(() => locales.value.map(l => ({ value: l.code, label: l.name ?? l.code, lang: l.language })))
</script>

<template>
  <UiSegmented
    class="language-switch"
    :model-value="locale"
    :label="t('preferences.language')"
    :options="options"
    @update:model-value="setLocale"
  />
</template>

<style scoped>
.language-switch {
  gap: var(--space-4);
  height: auto;
  padding: var(--space-4);
  background: var(--bg-raised);
}
.language-switch :deep(.item[aria-checked="true"]),
.language-switch :deep(.indicator) {
  border-color: transparent;
  background: var(--accent-subtle);
  box-shadow: none;
}
</style>
