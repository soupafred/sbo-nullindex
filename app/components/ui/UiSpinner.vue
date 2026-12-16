<script setup lang="ts">
// Style Guide › Spinner. Keeps turning with reduced motion, as the guide asks.
const { size = 24 } = defineProps<{ size?: 16 | 20 | 24 }>()
</script>

<template>
  <svg
    class="spinner"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.4"
    aria-hidden="true"
  >
    <circle
      cx="12"
      cy="12"
      r="10.8"
      opacity="0.2"
    />
    <path d="M12 1.2A10.8 10.8 0 0 1 22.8 12" />
  </svg>
</template>

<style scoped>
.spinner { flex: none; color: var(--text-primary); animation: spin 800ms linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
