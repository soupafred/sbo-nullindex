<script setup lang="ts">
/*
 * Empty state (design system › Feedback). Headline (Start Case) + one sentence +
 * at most one main action in the default slot; First use may add one secondary action.
 * - first-use: nothing created yet. Pass the module's retro icon (e.g. ICONS.retroNoCoupons).
 * - no-results: filters match nothing. Keep the filter bar; offer Clear Filters (secondary).
 * - no-access: say who can give access.
 * - all-clear: a queue is done. Mint tile, no action.
 * Retro (pixelarticons) icon at 32 in a 64 tile; at most one retro icon per view.
 */
const { kind, icon = undefined, headingLevel = 2 } = defineProps<{
  kind: 'first-use' | 'no-results' | 'no-access' | 'all-clear'
  title: string
  text: string
  /** A retro icon from ICONS. Needed for first-use; the others have a default. */
  icon?: string
  headingLevel?: 2 | 3 | 4
}>()

const DEFAULT_ICONS = {
  'first-use': ICONS.retroEmptyFolder,
  'no-results': ICONS.retroNoResults,
  'no-access': ICONS.retroLock,
  'all-clear': ICONS.retroAllClear,
}
</script>

<template>
  <div :class="['empty', kind]">
    <div class="tile">
      <Icon
        :name="icon ?? DEFAULT_ICONS[kind]"
        size="32"
      />
    </div>
    <div class="text">
      <component
        :is="`h${headingLevel}`"
        class="title"
      >
        {{ title }}
      </component>
      <p>{{ text }}</p>
    </div>
    <div
      v-if="$slots.default"
      class="actions"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-16);
  max-width: 480px;
  margin-inline: auto;
  padding: var(--space-32) var(--space-24);
  text-align: center;
}
.tile {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  background: var(--bg-surface);
  color: var(--text-primary);
}
/* Mint is fill only; the icon on it is always dark. */
.all-clear .tile { border-color: transparent; background: var(--accent-default); color: var(--accent-on); }
.text { display: flex; flex-direction: column; gap: var(--space-4); }
.title { margin: 0; color: var(--text-primary); font: var(--type-heading-sm); }
p { margin: 0; color: var(--text-secondary); font: var(--type-body-md); }
.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-8); }
</style>
