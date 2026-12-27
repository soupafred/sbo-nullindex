<script setup lang="ts">
// Landing › Stat cell: a mono label over a large mono number. Without a value the number is a
// skeleton of the same height, so the strip keeps its layout until real figures arrive.
defineProps<{ label: string, value?: string }>()
</script>

<template>
  <div class="stat-cell">
    <p class="type-mono-label label">
      {{ label }}
    </p>
    <p
      v-if="value"
      class="type-mono-stat-lg value"
    >
      {{ value }}
    </p>
    <div
      v-else
      class="value"
    >
      <UiSkeleton class="placeholder" />
    </div>
  </div>
</template>

<style scoped>
.stat-cell {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  min-width: 0;
  padding: var(--space-24) var(--space-32);
  /* The strip can set the cell fill (inset panel in dark mode). */
  background: var(--stat-cell-bg, var(--bg-raised));
}
p { margin: 0; }
.label { color: var(--text-secondary); }
.value { display: flex; align-items: center; height: 40px; color: var(--text-primary); }
.placeholder.placeholder { width: 112px; height: 28px; }
</style>
