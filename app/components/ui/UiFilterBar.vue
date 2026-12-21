<script setup lang="ts">
import type { AppliedFilter } from '~/types/Table'

/*
 * Filter bar (design system › Data). One per table, above it; it filters only that table.
 * - Record search on the left (280 wide), then the filters as outline buttons with a
 *   chevron (default size, same height as the search) that open a menu: put them in the
 *   default slot.
 * - Applied filters show their value as removable chips after a divider ("Status: Paid"),
 *   then a ghost Clear All.
 * - Search runs as you type, after a 300 ms pause, and matches names, emails and IDs.
 * - Wraps to a second line when the width runs out.
 * - Keep search, filters and sort in the page link so Back, refresh and shared links work,
 *   and show the result count under the bar ("24 of 1,284 orders").
 */
const { searchLabel, filters = [] } = defineProps<{
  /** Placeholder and accessible name of the search ("Search Orders"). */
  searchLabel: string
  filters?: AppliedFilter[]
}>()
const emit = defineEmits<{ remove: [key: string], clear: [] }>()
const search = defineModel<string>('search', { default: '' })

const { t } = useI18n()

// The field updates at once; the model only after a 300 ms pause in typing.
const typed = ref(search.value)
let timer: ReturnType<typeof setTimeout> | undefined
watch(typed, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => { search.value = value }, 300)
})
watch(search, (value) => {
  if (value !== typed.value) {
    clearTimeout(timer)
    typed.value = value
  }
})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="filter-bar">
    <div class="search">
      <UiInput
        v-model="typed"
        type="search"
        :placeholder="searchLabel"
        :aria-label="searchLabel"
      />
    </div>
    <slot />
    <template v-if="filters.length">
      <span
        class="divider"
        aria-hidden="true"
      />
      <UiFilterChip
        v-for="filter in filters"
        :key="filter.key"
        :remove-label="t('table.removeFilter', { filter: filter.label })"
        @remove="emit('remove', filter.key)"
      >
        {{ filter.label }}
      </UiFilterChip>
      <UiButton
        variant="ghost"
        size="small"
        @click="emit('clear')"
      >
        {{ t('table.clearAll') }}
      </UiButton>
    </template>
  </div>
</template>

<style scoped>
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-8);
}
.search { width: 280px; max-width: 100%; }
.divider {
  flex: none;
  width: 1px;
  height: var(--space-20);
  background: var(--border-default);
}
</style>
