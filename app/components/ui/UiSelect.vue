<script setup lang="ts" generic="T extends string">
import { SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectPortal, SelectRoot, SelectTrigger, SelectViewport } from 'reka-ui'

/*
 * Figma › Components › Input, Type = Select, with the Select menu (drawn, approval pending).
 * For up to 10 options. Longer lists need the Combobox (not built yet); 2 to 5 options that
 * should stay visible use UiRadioGroup.
 */
defineOptions({ inheritAttrs: false })

const { placeholder = undefined, disabled = false, options } = defineProps<{
  options: { value: T, label: string, icon?: string, disabled?: boolean, lang?: string }[]
  placeholder?: string
  disabled?: boolean
}>()
const model = defineModel<T>()

const { attrs, classes, disabled: isDisabled } = useFormField(() => disabled)
const selected = computed(() => options.find(o => o.value === model.value))
</script>

<template>
  <SelectRoot
    v-model="model"
    :disabled="isDisabled"
  >
    <SelectTrigger
      v-bind="{ ...$attrs, ...attrs }"
      :class="['ui-control', classes]"
    >
      <span
        :class="['value', { placeholder: !selected }]"
        :lang="selected?.lang"
      >{{ selected?.label ?? placeholder }}</span>
      <Icon
        :name="ICONS.chevronDown"
        size="16"
      />
    </SelectTrigger>
    <SelectPortal>
      <SelectContent
        class="ui-popup ui-select-menu"
        position="popper"
        :side-offset="4"
        :collision-padding="8"
        :body-lock="false"
      >
        <SelectViewport class="viewport">
          <SelectItem
            v-for="o in options"
            :key="o.value"
            :value="o.value"
            :disabled="o.disabled"
            :lang="o.lang"
            class="ui-menu-item"
          >
            <Icon
              v-if="o.icon"
              :name="o.icon"
              size="16"
              class="lead"
            />
            <SelectItemText class="label">
              {{ o.label }}
            </SelectItemText>
            <SelectItemIndicator class="check">
              <Icon
                :name="ICONS.check"
                size="16"
              />
            </SelectItemIndicator>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>

<!-- Not scoped: the menu renders at the end of <body>. -->
<style>
.ui-select-menu {
  width: max-content;
  min-width: max(240px, var(--reka-select-trigger-width));
  max-width: var(--reka-select-content-available-width);
  max-height: var(--reka-select-content-available-height);
}
.ui-select-menu .viewport { padding: var(--space-4); }
.ui-select-menu .lead { flex: none; color: var(--text-secondary); }
.ui-select-menu [data-disabled] .lead { color: inherit; }
.ui-select-menu .check { display: flex; flex: none; }
</style>
