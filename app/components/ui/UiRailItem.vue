<script setup lang="ts">
// Rail item (design system › Shell). The collapsed sidebar (64 rail) version of a nav item:
// a 40 × 40 icon link. The label is its accessible name and shows as a tooltip on hover
// and focus. Active keeps the mint tint and the 3px bar, with a dark icon.
const { to, label, exact = false } = defineProps<{
  to: string
  /** Use ICONS. */
  icon: string
  label: string
  /** Active only on this exact page, not on the pages below it (e.g. the dashboard). */
  exact?: boolean
}>()

const active = useNavActive(() => to, () => exact)
</script>

<template>
  <UiTooltip
    :text="label"
    side="right"
  >
    <NuxtLink
      :to="to"
      :class="['rail-item', { active }]"
      :aria-label="label"
      :aria-current="active ? 'page' : undefined"
    >
      <Icon
        :name="icon"
        size="20"
      />
    </NuxtLink>
  </UiTooltip>
</template>

<style scoped>
.rail-item {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--space-40);
  height: var(--space-40);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  transition: background-color var(--duration-fast) var(--easing-standard);
}

@media (hover: hover) {
  .rail-item:hover:not(.active) { background: var(--action-secondary); }
}

.active { background: var(--accent-subtle); color: var(--text-primary); }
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
