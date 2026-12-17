<script setup lang="ts">
// Figma › Components › Tag, Kind = Filter. An applied filter; the × removes it.
defineProps<{
  /** Accessible name of the ×. Say which filter it removes. */
  removeLabel: string
}>()
defineEmits<{ remove: [] }>()
</script>

<template>
  <span class="chip">
    <slot />
    <button
      type="button"
      :aria-label="removeLabel"
      @click="$emit('remove')"
    >
      <Icon
        :name="ICONS.close"
        size="16"
      />
    </button>
  </span>
</template>

<style scoped>
.chip {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: var(--space-4);
  height: 28px;
  padding: 0 var(--space-6) 0 var(--space-12);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-full);
  background: var(--bg-default);
  color: var(--text-primary);
  font: var(--type-label-sm);
  white-space: nowrap;
}
button {
  position: relative;
  display: flex;
  padding: 0;
  border: 0;
  border-radius: var(--radius-full);
  background: none;
  color: var(--text-secondary);
  cursor: pointer;
}
/* The × is 16; the area that reacts to a tap is larger. */
button::after { content: ""; position: absolute; inset: -6px; }
@media (hover: hover) {
  .chip:hover { border-color: var(--border-strong); background: var(--action-secondary); }
}
</style>
