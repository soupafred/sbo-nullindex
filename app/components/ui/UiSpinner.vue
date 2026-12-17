<script setup lang="ts">
// Style Guide › Spinner, in the color of the text around it. Keeps turning with reduced motion, as the guide asks.
const { size = 24 } = defineProps<{ size?: 16 | 20 | 24 }>()

// 2, 2.2 and 2.4 thick at 16, 20 and 24, so the small one stays visible.
const stroke = computed(() => 1.2 + size * 0.05)
const center = computed(() => size / 2)
const radius = computed(() => (size - stroke.value) / 2)
</script>

<template>
  <svg
    class="spinner"
    :width="size"
    :height="size"
    :viewBox="`0 0 ${size} ${size}`"
    fill="none"
    stroke="currentColor"
    :stroke-width="stroke"
    aria-hidden="true"
  >
    <circle
      :cx="center"
      :cy="center"
      :r="radius"
      opacity="0.2"
    />
    <path :d="`M${center} ${stroke / 2}A${radius} ${radius} 0 0 1 ${size - stroke / 2} ${center}`" />
  </svg>
</template>

<style scoped>
.spinner { flex: none; animation: spin 800ms linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
