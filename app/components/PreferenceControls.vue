<script setup lang="ts">
// Temporary, unstyled language and theme controls. The designed versions (sidebar user
// menu, language switch under no-shell cards) come with the approved components.
const { locale, locales, setLocale, t } = useI18n()
const { theme } = useTheme()
</script>

<template>
  <div>
    <label>
      <Icon
        :name="ICONS.language"
        size="16"
      />
      {{ t('preferences.language') }}
      <select
        :value="locale"
        @change="setLocale(($event.target as HTMLSelectElement).value as typeof locale)"
      >
        <option
          v-for="l in locales"
          :key="l.code"
          :value="l.code"
          :lang="l.language"
        >
          {{ l.name }}
        </option>
      </select>
    </label>
    <label>
      {{ t('preferences.theme') }}
      <select v-model="theme">
        <option value="system">{{ t('preferences.themeSystem') }}</option>
        <option value="light">{{ t('preferences.themeLight') }}</option>
        <option value="dark">{{ t('preferences.themeDark') }}</option>
      </select>
    </label>
  </div>
</template>
