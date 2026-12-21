<script setup lang="ts">
/*
 * Progress bar (design system). 4 high, full radius; track in the secondary action color,
 * fill in the primary.
 * - With a value: known progress (imports, exports, capacity sold). Show the number next
 *   to it in DM Mono ("412 / 500"); the bar never fakes a value.
 * - Without a value: work of unknown length that keeps data on screen, such as a table
 *   refreshing. The fill sweeps in a loop, and keeps moving with reduced motion because
 *   it shows work is happening. For a first load use a skeleton instead.
 */
const { value = undefined, max = 100, label } = defineProps<{
  /** Omit for unknown progress. */
  value?: number
  max?: number
  /** Accessible name: what is in progress. */
  label: string
}>()

const percent = computed(() => value === undefined
  ? undefined
  : Math.min(100, Math.max(0, (value * 100) / max)))
</script>

<template>
  <div
    :class="['track', { indeterminate: percent === undefined }]"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    :aria-valuemax="value === undefined ? undefined : max"
    :aria-valuenow="value"
  >
    <span
      class="fill"
      :style="percent === undefined ? undefined : { width: `${percent}%` }"
    />
  </div>
</template>

<style scoped>
.track {
  position: relative;
  height: 4px;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--action-secondary);
}
.fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: inherit;
  background: var(--action-primary);
}

/* One sweep per shimmer cycle, linear, looping. */
.indeterminate .fill {
  width: 30%;
  animation: sweep var(--duration-shimmer) linear infinite;
}
@keyframes sweep {
  from { transform: translateX(-100%); }
  to { transform: translateX(calc(100% / 0.3)); }
}
</style>
