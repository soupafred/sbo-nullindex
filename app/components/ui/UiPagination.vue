<script setup lang="ts">
/*
 * Pagination (design system › Navigation). Sits under a table. Simple (Previous / Next) for
 * short lists, Numbered for long ones. Paging keeps the filters and sort.
 * - v-model:page is 1-based. The page belongs in the URL with the filters: bind it to a
 *   value read from and written to the route query.
 * - Shows nothing when there are no results (the table shows its empty state instead).
 */
const { total, pageSize, kind = 'simple' } = defineProps<{
  /** Number of records across all pages. */
  total: number
  pageSize: number
  kind?: 'simple' | 'numbered'
}>()
const page = defineModel<number>('page', { default: 1 })

const { t } = useI18n()
const format = useFormat()

const last = computed(() => Math.max(1, Math.ceil(total / pageSize)))
const current = computed(() => Math.min(Math.max(1, Math.trunc(page.value) || 1), last.value))
const from = computed(() => (current.value - 1) * pageSize + 1)
const to = computed(() => Math.min(current.value * pageSize, total))
const items = computed(() => pageItems(current.value, last.value))

function go(target: number) {
  if (target >= 1 && target <= last.value && target !== current.value) page.value = target
}
</script>

<template>
  <nav
    v-if="total > 0"
    class="pagination"
    :aria-label="t('navigation.pagination')"
  >
    <p class="range">
      {{ t('navigation.range', { from: format.number(from), to: format.number(to), total: format.number(total) }) }}
    </p>

    <!-- One page: only the range text, no page buttons. -->
    <div
      v-if="kind === 'simple' && last > 1"
      class="pager"
    >
      <UiButton
        variant="outline"
        size="small"
        :disabled="current <= 1"
        @click="go(current - 1)"
      >
        {{ t('navigation.previous') }}
      </UiButton>
      <UiButton
        variant="outline"
        size="small"
        :disabled="current >= last"
        @click="go(current + 1)"
      >
        {{ t('navigation.next') }}
      </UiButton>
    </div>

    <div
      v-else-if="last > 1"
      class="pager"
    >
      <UiIconButton
        :icon="ICONS.chevronLeft"
        :label="t('navigation.previousPage')"
        size="small"
        :disabled="current <= 1"
        @click="go(current - 1)"
      />
      <template
        v-for="(item, i) in items"
        :key="i"
      >
        <span
          v-if="item === 'gap'"
          class="page gap"
          aria-hidden="true"
        >…</span>
        <!-- Page item: its own 32 square with a raised selected state, which UiButton doesn't draw. -->
        <button
          v-else
          type="button"
          class="page"
          :aria-label="t('navigation.page', { page: format.number(item) })"
          :aria-current="item === current ? 'page' : undefined"
          @click="go(item)"
        >
          {{ format.number(item) }}
        </button>
      </template>
      <UiIconButton
        :icon="ICONS.chevronRight"
        :label="t('navigation.nextPage')"
        size="small"
        :disabled="current >= last"
        @click="go(current + 1)"
      />
    </div>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-8);
  min-height: var(--size-control-md);
}
.range {
  margin: 0;
  color: var(--text-secondary);
  font: var(--type-body-sm);
}
.pager {
  display: flex;
  align-items: center;
  gap: var(--space-8);
  margin-left: auto;
}

.page {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  min-width: var(--size-control-sm);
  height: var(--size-control-sm);
  padding: 0 var(--space-4);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--text-secondary);
  font: var(--type-label-md);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
button.page {
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--easing-standard);
}
@media (hover: hover) {
  button.page:not([aria-current]):hover { background: var(--action-secondary); }
}
.page[aria-current="page"] {
  border-color: var(--border-strong);
  background: var(--bg-raised);
  color: var(--text-primary);
  font: var(--type-label-md-strong);
}
</style>
