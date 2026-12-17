<script setup lang="ts">
// Figma › Components › Divider. Inside menus and cards, or between toolbar groups (vertical).
// Prefer spacing, and never put one on a card's border.
const { orientation = 'horizontal' } = defineProps<{ orientation?: 'horizontal' | 'vertical' }>()
</script>

<template>
  <hr
    :class="orientation"
    :aria-orientation="orientation"
  >
</template>

<style scoped>
hr { flex: none; margin: 0; border: 0; background: var(--border-default); }
.horizontal { width: 100%; height: 1px; }
.vertical { width: 1px; height: var(--space-24); }
</style>
