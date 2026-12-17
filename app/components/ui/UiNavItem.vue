<script setup lang="ts">
// Nav item (design system › Shell). A link in the expanded sidebar: icon 20 + label, 36 high.
// It fills the sidebar's width. List only the active service's modules the user can open.
// Active (the current page or a page below it): mint tint, 3px bar, semibold label and a
// dark icon, never color alone. Only one item is active at a time. Counts in DM Mono.
const { to, count = undefined, exact = false } = defineProps<{
  to: string
  /** Use ICONS. */
  icon: string
  label: string
  /** Optional number after the label, e.g. items waiting. */
  count?: number
  /** Active only on this exact page, not on the pages below it (e.g. the dashboard). */
  exact?: boolean
}>()

const active = useNavActive(() => to, () => exact)
const { number } = useFormat()
</script>

<template>
  <NuxtLink
    :to="to"
    :class="['nav-item', { active }]"
    :aria-current="active ? 'page' : undefined"
  >
    <Icon
      :name="icon"
      size="20"
      class="icon"
    />
    <span
      class="label"
      @pointerenter="titleIfTruncated($event, label)"
    >{{ label }}</span>
    <span
      v-if="count !== undefined"
      class="count type-mono-code-sm"
    >{{ number(count) }}</span>
  </NuxtLink>
</template>

<style scoped>
.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-12);
  width: 100%;
  height: var(--size-control-md);
  padding: 0 var(--space-8) 0 var(--space-12);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font: var(--type-label-lg);
  text-decoration: none;
  transition: background-color var(--duration-fast) var(--easing-standard);
}
.icon, .count { flex: none; }
.count { color: var(--text-secondary); }
.label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (hover: hover) {
  .nav-item:hover:not(.active) { background: var(--action-secondary); }
  .nav-item:hover .label { color: var(--text-primary); }
}

.active { background: var(--accent-subtle); font: var(--type-label-lg-strong); }
.active .icon, .active .label { color: var(--text-primary); }
/* The active bar: 3 wide, 16 high, centered on the left edge. */
.active::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 3px;
  height: var(--space-16);
  margin: auto 0;
  border-radius: var(--space-2);
  background: var(--accent-default);
}
</style>
