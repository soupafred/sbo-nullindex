<script setup lang="ts">
// Figma › Components › Input, Type = Textarea. Other attributes go to the <textarea>.
defineOptions({ inheritAttrs: false })

const { disabled = false } = defineProps<{ disabled?: boolean }>()
const model = defineModel<string>({ default: '' })

const { attrs, classes } = useFormField(() => disabled)
const input = useTemplateRef('input')
defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <div :class="['ui-control', 'textarea', classes]">
    <textarea
      ref="input"
      v-model="model"
      v-bind="{ ...$attrs, ...attrs }"
    />
  </div>
</template>

<style scoped>
/* 88 high with the border. The textarea fills the box, so its resize handle is in the corner. */
.ui-control.textarea { height: auto; padding: 0; }
.ui-control textarea { height: 86px; min-height: 86px; padding: var(--space-8) var(--space-12); border-radius: inherit; resize: vertical; }
</style>
