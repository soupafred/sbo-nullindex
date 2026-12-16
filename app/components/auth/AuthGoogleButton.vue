<script setup lang="ts">
// Google branding rules: full-color G at 20, these colors and this wording. Don't restyle.
const { t } = useI18n()
</script>

<template>
  <button type="button">
    <img
      src="~/assets/images/google-g.svg"
      alt=""
      width="20"
      height="20"
    >
    {{ t('auth.google') }}
  </button>
</template>

<style scoped>
button {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: var(--space-40);
  padding: 0 var(--space-12);
  border: 1px solid var(--brand-google-border);
  border-radius: var(--radius-md);
  background: var(--brand-google-fill);
  color: var(--brand-google-text);
  font: var(--type-brand-google-button);
  cursor: pointer;
}
button:lang(km) { font: var(--type-label-lg); }
</style>
