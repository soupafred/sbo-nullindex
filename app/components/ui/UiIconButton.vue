<script setup lang="ts">
defineOptions({ inheritAttrs: false })

// Figma › Components › Button, Content = Icon only. For well-known actions (search, more,
// close, notifications). The label is the accessible name and the tooltip.
const { variant = 'ghost', size = 'default', dot = false } = defineProps<{
  icon: string
  label: string
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'default' | 'small'
  /** Something new, e.g. unread notifications. Say it in the label too. */
  dot?: boolean
}>()
// Everything else (to, disabled, loading, type, listeners) goes to UiButton.
</script>

<template>
  <UiTooltip :text="label">
    <UiButton
      v-bind="$attrs"
      :icon="icon"
      :variant="variant"
      :size="size"
      :aria-label="label"
      :class="['icon-button', size, { dot }]"
    />
  </UiTooltip>
</template>

<style scoped>
.icon-button.icon-button { flex: none; width: var(--size-control-md); padding: 0; }
.icon-button.small { width: var(--size-control-sm); }
.dot::before {
  content: "";
  position: absolute;
  top: calc(6px - var(--border-width));
  right: calc(6px - var(--border-width));
  width: var(--space-8);
  height: var(--space-8);
  border-radius: var(--radius-full);
  background: var(--accent-default);
  box-shadow: 0 0 0 2px var(--bg-raised);
}
.dot.small::before { top: calc(5px - var(--border-width)); }
</style>
