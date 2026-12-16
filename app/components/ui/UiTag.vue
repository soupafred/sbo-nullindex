<script setup lang="ts">
import { NuxtLink } from '#components'

// Figma › Components › Tag. Labels a record. Never a status color; that's a badge.
// Only a tag that links somewhere reacts to hover. For an applied filter use UiFilterChip.
defineProps<{ to?: string }>()
</script>

<template>
  <component
    :is="to ? NuxtLink : 'span'"
    :to="to"
    class="tag"
  >
    <slot />
  </component>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  height: var(--space-24);
  padding: 0 var(--space-8);
  border-radius: var(--radius-sm);
  background: var(--action-secondary);
  color: var(--text-primary);
  font: var(--type-label-sm);
  text-decoration: none;
  white-space: nowrap;
}
@media (hover: hover) {
  a.tag:hover { background: var(--action-secondary-hover); }
}
</style>
