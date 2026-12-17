<script setup lang="ts">
/*
 * Figma › Components › Input, Type = Number. The model is a number, or null when empty.
 * Takes Latin digits only: anything else isn't entered, and Khmer or other digits show how to
 * fix it. Range checks (minimum, maximum) belong to the form, on blur and on submit.
 */
defineOptions({ inheritAttrs: false })

const { decimals = 0, suffix = undefined, disabled = false } = defineProps<{
  /** Digits after the dot: 0 for counts, 2 for USD. */
  decimals?: number
  /** Unit, e.g. USD or %. */
  suffix?: string
  disabled?: boolean
}>()
const model = defineModel<number | null>({ default: null })

const { t } = useI18n()
const { attrs, classes, setNotice } = useFormField(() => disabled)
const input = useTemplateRef('input')
defineExpose({ focus: () => input.value?.focus() })

const display = (value: number | null) => value === null ? '' : formatNumberInput(value, decimals)
const text = ref(display(model.value))

// Follow changes made by the page, without rewriting what is being typed.
watch(model, (value) => {
  if (parseNumberInput(text.value, decimals) !== value) text.value = display(value)
})

function onInput(event: Event) {
  const el = event.target as HTMLInputElement
  const next = el.value
  if (isNumberInput(next, decimals)) {
    text.value = next
    model.value = parseNumberInput(next, decimals)
    setNotice(undefined)
    return
  }
  // Put the last valid text back, with the caret where it was.
  const caret = Math.max(0, (el.selectionStart ?? next.length) - Math.max(0, next.length - text.value.length))
  el.value = text.value
  el.setSelectionRange(caret, caret)
  if (hasOtherDigits(next)) setNotice(t('form.latinDigits'))
}

function onBlur() {
  text.value = display(model.value)
  setNotice(undefined)
}
</script>

<template>
  <div
    :class="['ui-control', classes]"
    @click="input?.focus()"
  >
    <input
      ref="input"
      type="text"
      :inputmode="decimals ? 'decimal' : 'numeric'"
      autocomplete="off"
      class="tabular-nums"
      v-bind="{ ...$attrs, ...attrs }"
      :value="text"
      @input="onInput"
      @blur="onBlur"
    >
    <span
      v-if="suffix"
      class="suffix type-mono-label"
    >{{ suffix }}</span>
  </div>
</template>

<style scoped>
.suffix { flex: none; color: var(--text-secondary); }
.disabled .suffix { color: var(--text-disabled); }
</style>
