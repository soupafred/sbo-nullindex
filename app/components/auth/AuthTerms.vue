<script setup lang="ts">
// The Terms and Privacy pages don't exist yet; give these links an href once they do.
const { t } = useI18n()
</script>

<template>
  <i18n-t
    keypath="auth.terms"
    tag="p"
    scope="global"
  >
    <template #terms>
      <a>{{ t('auth.termsOfService') }}</a>
    </template>
    <template #privacy>
      <a>{{ t('auth.privacyPolicy') }}</a>
    </template>
  </i18n-t>
</template>

<style scoped>
p { margin: 0; color: var(--text-secondary); font: var(--type-body-xs); }
a { color: var(--text-primary); text-decoration: underline; }
</style>
