<script setup lang="ts">
// Figma › Components › Switch. For settings that apply at once. If the form has a Save button
// use UiCheckbox. Other attributes (disabled, …) go to the <input>.
defineOptions({ inheritAttrs: false })

defineProps<{ label: string, hideLabel?: boolean }>()
const model = defineModel<boolean>({ default: false })
</script>

<template>
  <label :class="['ui-choice', { bare: hideLabel }]">
    <input
      v-model="model"
      type="checkbox"
      role="switch"
      :aria-label="hideLabel ? label : undefined"
      v-bind="$attrs"
    >
    <span v-if="!hideLabel">{{ label }}</span>
  </label>
</template>

<style scoped>
.ui-choice input {
  width: 32px;
  height: 20px;
  margin-top: 1px;
  border: 0;
  border-radius: var(--radius-full);
  background: var(--border-input);
}
.ui-choice input::before {
  top: 2px;
  left: 2px;
  border-radius: var(--radius-full);
  background: var(--action-on-primary);
  transition: transform var(--duration-fast) var(--easing-standard);
}
.ui-choice input:checked { background: var(--action-primary); }
.ui-choice input:checked::before { transform: translateX(12px); }
@media (hover: hover) {
  .ui-choice:hover input:enabled { background: var(--border-input-hover); }
  .ui-choice:hover input:checked:enabled { background: var(--action-primary-hover); }
}
.ui-choice input:disabled { background: var(--action-disabled); box-shadow: inset 0 0 0 1px var(--border-default); }
.ui-choice input:disabled::before { background: var(--text-disabled); }
@media (prefers-reduced-motion: reduce) {
  .ui-choice input::before { transition: none; }
}
</style>
