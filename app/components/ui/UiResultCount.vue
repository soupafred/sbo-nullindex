<script setup lang="ts">
/*
 * Result count (design system › Data, table list pieces). Under the filter bar, above
 * the table header, lined up with the search box.
 * - Filtered: the match count in semibold, then " of 1,284 orders". Unfiltered: the
 *   total only ("1,284 orders"). Tabular numbers.
 * - While a refresh runs, keep passing the old numbers. Zero matches reads
 *   "0 of 1,284 orders" above the No results empty state.
 * Put it in UiTable's `count` slot.
 */
const { matched = undefined, total, noun } = defineProps<{
  /** Rows matching the filters; leave out when nothing is filtered. */
  matched?: number
  total: number
  /** The rows' noun, already translated and pluralized for a count ("orders"). */
  noun: (count: number) => string
}>()

const { number } = useFormat()
</script>

<template>
  <p class="count">
    <i18n-t
      v-if="matched !== undefined"
      keypath="table.countFiltered"
      scope="global"
    >
      <template #matched>
        <strong>{{ number(matched) }}</strong>
      </template>
      <template #total>
        {{ number(total) }}
      </template>
      <template #noun>
        {{ noun(total) }}
      </template>
    </i18n-t>
    <template v-else>
      {{ $t('table.countTotal', { total: number(total), noun: noun(total) }) }}
    </template>
  </p>
</template>

<style scoped>
.count {
  margin: 0;
  padding: 0 var(--space-16) var(--space-8);
  color: var(--text-secondary);
  font: var(--type-body-sm);
  font-variant-numeric: tabular-nums;
}
strong {
  color: var(--text-primary);
  font: var(--type-label-md-strong);
}
</style>
