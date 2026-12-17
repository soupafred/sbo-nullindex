<script setup lang="ts">
/*
 * Bulk action bar (design system). Floats at the bottom centre of a table while one or
 * more rows are selected, and hides when nothing is. It never moves the table.
 * - Order: selected count, Clear, divider, safe actions, the destructive action last.
 *   Put the actions in the default slot as small UiButtons (secondary, danger last).
 * - Every action sits on one 48px row.
 * - Inverse surface, like the toast: dark on Light pages, light on Dark pages. The action
 *   buttons use the opposite mode to the page so they read on that surface.
 * - Hide actions the person can't use for every selected row, and say why in a tooltip.
 * - Reversible actions run at once with an Undo toast; destructive ones confirm with the
 *   count ("Delete 2 orders?").
 * Place it as the last child of the table's card, outside any sideways-scrolling
 * wrapper: it sticks to the bottom of the screen while the table is taller than it.
 */
const { count } = defineProps<{
  /** Selected rows. 0 hides the bar. */
  count: number
}>()
const emit = defineEmits<{ clear: [] }>()

const { t } = useI18n()
const { number } = useFormat()

const selected = computed(() => t('bulk.selected', { count: number(count) }, count))
</script>

<template>
  <div class="anchor">
    <!-- Always present, so the count is announced from the first selection on. -->
    <p
      class="announce"
      aria-live="polite"
    >
      {{ count > 0 ? selected : '' }}
    </p>
    <Transition>
      <div
        v-if="count > 0"
        class="bar"
        role="group"
        :aria-label="t('bulk.actions')"
      >
        <p
          class="count"
          aria-hidden="true"
        >
          {{ selected }}
        </p>
        <div
          class="items"
          data-theme="dark"
        >
          <UiButton
            variant="ghost"
            size="small"
            @click="emit('clear')"
          >
            {{ t('form.clear') }}
          </UiButton>
          <span
            class="divider"
            aria-hidden="true"
          />
          <slot />
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* Zero-height anchor: sticks to the bottom of the screen, or of the table once it ends. */
.anchor {
  position: sticky;
  bottom: var(--space-24);
  z-index: 10;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  height: 0;
  pointer-events: none;
}

.bar {
  display: flex;
  align-items: center;
  gap: var(--space-8);
  max-width: calc(100% - 2 * var(--space-24));
  padding: var(--space-8) var(--space-8) var(--space-8) var(--space-16);
  border-radius: var(--radius-lg);
  background: var(--bg-inverse);
  box-shadow: var(--elevation-lg);
  pointer-events: auto;
}

.count {
  flex: none;
  margin: 0;
  color: var(--text-inverse);
  font: var(--type-label-lg-strong);
  white-space: nowrap;
}

.items {
  display: flex;
  align-items: center;
  gap: var(--space-8);
  background: transparent;
}

/* The buttons take the opposite mode to the page: dark on Light pages, light on Dark. */
:root[data-theme="dark"] .items { color-scheme: light; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) .items { color-scheme: light; }
}

.divider {
  flex: none;
  width: 1px;
  height: var(--space-20);
  background: var(--border-default);
}

.announce {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* Rise 8px + fade in (moderate, enter); fade out (fast, exit), like the toast. */
.v-enter-active { transition: opacity var(--duration-moderate) var(--easing-enter), transform var(--duration-moderate) var(--easing-enter); }
.v-leave-active { transition: opacity var(--duration-fast) var(--easing-exit); }
.v-enter-from { opacity: 0; transform: translateY(8px); }
.v-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .v-enter-active { transition: opacity var(--duration-fast) linear; }
  .v-enter-from { transform: none; }
}
</style>
