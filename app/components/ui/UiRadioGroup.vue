<script setup lang="ts" generic="T extends string">
// Figma › Components › Radio. One choice out of 2 to 5 visible options; for more use UiSelect.
defineProps<{
  label: string
  options: { value: T, label: string, disabled?: boolean }[]
  disabled?: boolean
}>()
const model = defineModel<T>()
const name = useId()
</script>

<template>
  <fieldset :disabled="disabled">
    <legend>{{ label }}</legend>
    <label
      v-for="o in options"
      :key="o.value"
      class="ui-choice"
    >
      <input
        v-model="model"
        type="radio"
        :name="name"
        :value="o.value"
        :disabled="o.disabled"
      >
      <span>{{ o.label }}</span>
    </label>
  </fieldset>
</template>

<style scoped>
fieldset { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-12); min-width: 0; margin: 0; padding: 0; border: 0; }
legend { margin-bottom: var(--space-12); padding: 0; font: var(--type-label-md); }
input { border-radius: var(--radius-full); }
/* A 6px dot in the 16px mark. */
input:checked::before { top: 4px; left: 4px; width: 6px; height: 6px; border-radius: var(--radius-full); }
</style>
