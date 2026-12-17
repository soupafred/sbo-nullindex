<script setup lang="ts">
/*
 * Figma › Components › Checkbox. For independent options in forms with a Save, and for
 * selecting rows. Short, positive labels. For settings that apply at once use UiSwitch.
 * Other attributes (disabled, name, …) go to the <input>.
 */
defineOptions({ inheritAttrs: false })

defineProps<{
  label: string
  /** Only in tables, where the row gives the context. Screen readers still get the label. */
  hideLabel?: boolean
  /** For a parent whose children are partly selected. */
  indeterminate?: boolean
}>()
const model = defineModel<boolean>({ default: false })
</script>

<template>
  <label :class="['ui-choice', { bare: hideLabel }]">
    <input
      v-model="model"
      type="checkbox"
      :indeterminate.prop="indeterminate"
      :aria-label="hideLabel ? label : undefined"
      v-bind="$attrs"
    >
    <span v-if="!hideLabel">{{ label }}</span>
  </label>
</template>

<style scoped>
input { border-radius: var(--radius-xs); }
input::before { -webkit-mask: var(--mark) center / 16px no-repeat; mask: var(--mark) center / 16px no-repeat; }
input:checked { --mark: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 8.5 2.8 2.8L12 5.5'/%3E%3C/svg%3E"); }
input:indeterminate { --mark: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M4.5 8h7'/%3E%3C/svg%3E"); }
</style>
