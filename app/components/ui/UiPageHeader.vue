<script setup lang="ts">
/*
 * Page header (design system › Navigation). Frames every page: title, one line of context,
 * actions on the right.
 * - list: plural title ("Events") with an optional count.
 * - detail: the record ID in DM Mono ("ORD-20491") with its status badge in the `badge` slot.
 * - overview: overview and dashboard pages; actions are the time range (UiSegmented: 7d, 30d,
 *   90d) and Export.
 * Actions (`actions` slot): UiButton / UiIconButton, Secondary first, at most one Primary,
 * placed last. On narrow screens the actions move under the title and wrap.
 */
const { kind = 'list', count = undefined, description = undefined } = defineProps<{
  kind?: 'list' | 'detail' | 'overview'
  title: string
  /** List pages: the number of records, shown after the title. */
  count?: number
  /** One line of context under the title; or use the `description` slot. */
  description?: string
}>()

const format = useFormat()
</script>

<template>
  <header :class="['page-header', kind]">
    <div class="text">
      <div class="title-row">
        <h1 class="title">
          {{ title }}
        </h1>
        <span
          v-if="kind === 'list' && count !== undefined"
          class="count"
        >{{ format.number(count) }}</span>
        <slot name="badge" />
      </div>
      <p
        v-if="description || $slots.description"
        class="description"
      >
        <slot name="description">
          {{ description }}
        </slot>
      </p>
    </div>
    <div
      v-if="$slots.actions"
      class="actions"
    >
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-16) var(--space-24);
}
.text {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}
.title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-8);
}
.title {
  margin: 0;
  color: var(--text-primary);
  font: var(--type-heading-lg);
  letter-spacing: var(--type-heading-lg-tracking);
}
.detail .title {
  font: var(--type-mono-stat-md);
  letter-spacing: var(--type-mono-stat-md-tracking);
  white-space: nowrap;
}
.count {
  color: var(--text-secondary);
  font: var(--type-mono-code);
}
.description {
  margin: 0;
  color: var(--text-secondary);
  font: var(--type-body-md);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-8);
  margin-left: auto;
}
</style>
