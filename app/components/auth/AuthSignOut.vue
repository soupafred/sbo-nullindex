<script setup lang="ts">
const { t } = useI18n()
const { signOut } = useSession()
</script>

<template>
  <button
    type="button"
    @click="signOut"
  >
    {{ t('auth.signOut') }}
  </button>
</template>

<style scoped>
button {
  align-self: flex-start;
  padding: 0;
  border: 0;
  border-radius: var(--radius-xs);
  background: none;
  color: var(--text-primary);
  font: var(--type-label-md);
  text-decoration: underline;
  white-space: nowrap;
  cursor: pointer;
}
</style>
