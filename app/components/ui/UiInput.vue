<script setup lang="ts">
/*
 * Input (design system): Text, Search and Code. Numbers use UiNumberInput, long text
 * UiTextarea, choices UiSelect or UiCombobox, dates UiDateInput or UiDateRangeInput. Keeps
 * exactly what was typed, Khmer digits included. Other attributes (placeholder, name,
 * maxlength, autocomplete, …) go to the <input>.
 */
defineOptions({ inheritAttrs: false })

const { type = 'text', icon = undefined, disabled = false } = defineProps<{
  /** `code` is for codes and IDs (DM Mono). */
  type?: 'text' | 'email' | 'search' | 'code'
  /** Optional leading icon. Search always has its own. */
  icon?: string
  disabled?: boolean
}>()
const model = defineModel<string>({ default: '' })

const { attrs, classes } = useFormField(() => disabled)
const input = useTemplateRef('input')
const leading = computed(() => type === 'search' ? ICONS.search : icon)
defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <div
    :class="['ui-control', classes, { code: type === 'code' }]"
    @click="input?.focus()"
  >
    <Icon
      v-if="leading"
      :name="leading"
      size="16"
    />
    <input
      ref="input"
      v-model="model"
      :type="type === 'code' ? 'text' : type"
      :spellcheck="type === 'code' ? false : undefined"
      :autocapitalize="type === 'code' ? 'off' : undefined"
      v-bind="{ ...$attrs, ...attrs }"
    >
  </div>
</template>

<style scoped>
.ui-control.code { font: var(--type-mono-code); }
</style>
