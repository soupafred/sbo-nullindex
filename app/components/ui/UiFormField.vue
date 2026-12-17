<script setup lang="ts">
/*
 * Figma › Components › Form field. Label above, one control, helper or error below.
 * - Mark optional fields; never mark required ones.
 * - Helper explains format or impact. The error replaces it and says how to fix the problem.
 * - Validate on blur and on submit, not on every keystroke, and keep what was typed.
 * Checkboxes, radios and switches have their own labels and don't go in here.
 */
const { optional = false, disabled = false, wide = false, error = undefined, helper = undefined } = defineProps<{
  label: string
  optional?: boolean
  helper?: string
  error?: string
  disabled?: boolean
  /** Fills its container (focused forms, two fields in a row). Default is at most 320. */
  wide?: boolean
}>()

const { t } = useI18n()
const id = useId()
const notice = ref<string>()
const problem = computed(() => error || notice.value)

provideFormField({
  id,
  describedBy: computed(() => problem.value || helper ? `${id}-text` : undefined),
  invalid: computed(() => !!problem.value),
  disabled: computed(() => disabled),
  optional: computed(() => optional),
  notice,
})
</script>

<template>
  <div :class="['field', { wide, disabled }]">
    <label :for="id">
      {{ label }}
      <span v-if="optional">{{ t('form.optional') }}</span>
    </label>
    <slot />
    <!-- Always rendered, so screen readers announce an error that appears later. -->
    <div
      :id="`${id}-text`"
      aria-live="polite"
      :class="['text', { error: problem, empty: !problem && !helper }]"
    >
      <Icon
        v-if="problem"
        :name="ICONS.error"
        size="16"
      />
      <span v-if="problem || helper">{{ problem || helper }}</span>
    </div>
  </div>
</template>

<style scoped>
.field { display: flex; flex-direction: column; gap: var(--space-6); width: 100%; min-width: 0; max-width: 320px; }
.wide { max-width: none; }
label { align-self: flex-start; color: var(--text-primary); font: var(--type-label-md); }
label span { color: var(--text-secondary); font: var(--type-body-sm); }
.disabled label { color: var(--text-secondary); }
.text { display: flex; gap: var(--space-6); color: var(--text-secondary); font: var(--type-body-sm); overflow-wrap: anywhere; }
.text .iconify { flex: none; margin-top: var(--space-2); }
.text span { min-width: 0; }
.empty { margin-top: calc(-1 * var(--space-6)); }
.error { color: var(--status-danger-text); }
</style>
