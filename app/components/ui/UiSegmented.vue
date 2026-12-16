<script setup lang="ts" generic="T extends string">
// Style Guide › Language switch.
defineProps<{ label: string, options: { value: T, label: string, lang?: string }[] }>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <div
    class="segmented"
    role="group"
    :aria-label="label"
  >
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      :lang="o.lang"
      :aria-pressed="model === o.value"
      @click="model = o.value"
    >
      {{ o.label }}
    </button>
  </div>
</template>

<style scoped>
.segmented {
  display: inline-flex;
  gap: var(--space-4);
  padding: var(--space-4);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  background: var(--bg-default);
}
button {
  height: 28px;
  padding: 0 var(--space-12);
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-secondary);
  font: var(--type-label-md);
  white-space: nowrap;
  cursor: pointer;
}
button:hover { color: var(--text-primary); }
button[aria-pressed="true"] { background: var(--accent-subtle); color: var(--text-primary); font: var(--type-label-md-strong); }
</style>
