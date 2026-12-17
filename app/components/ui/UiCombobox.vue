<script setup lang="ts" generic="T extends string">
import type { MenuOption } from '~/types/Menu'
import { ListboxContent, ListboxFilter, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxItemIndicator, ListboxRoot, PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'

/*
 * Combobox (design system › Overlays): a Select with a search field, for lists over 10
 * options such as venues or attendees. Typing filters the list (any part of the label,
 * case ignored); arrows move, Enter picks, Escape closes and returns focus to the field.
 * `groupLabel` names the list ("Venues"); `hint` is one line under it, e.g. where to go
 * when the option is missing.
 */
defineOptions({ inheritAttrs: false })

const { placeholder = undefined, disabled = false, options, groupLabel = undefined, hint = undefined } = defineProps<{
  options: MenuOption<T>[]
  placeholder?: string
  disabled?: boolean
  groupLabel?: string
  hint?: string
}>()
const model = defineModel<T>()

const { t } = useI18n()
const { attrs, classes } = useFormField(() => disabled)
const open = ref(false)
const query = ref('')

const selected = computed(() => options.find(o => o.value === model.value))
const shown = computed(() => {
  const q = query.value.trim().toLocaleLowerCase()
  return q ? options.filter(o => o.label.toLocaleLowerCase().includes(q)) : options
})

function onOpen(isOpen: boolean) {
  open.value = isOpen
  if (isOpen) query.value = ''
}

function pick(value: unknown) {
  if (value == null) return
  model.value = value as T
  open.value = false
}
</script>

<template>
  <PopoverRoot
    :open="open"
    @update:open="onOpen"
  >
    <PopoverAnchor as-child>
      <!-- Our own button, so the field's id wins over Reka's and the label points at it. -->
      <PopoverTrigger as-child>
        <button
          type="button"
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
        </button>
      </PopoverTrigger>
    </PopoverAnchor>
    <PopoverPortal>
      <PopoverContent
        class="ui-popup ui-menu ui-combobox-menu"
        align="start"
        :side-offset="4"
        :collision-padding="8"
      >
        <ListboxRoot
          :model-value="model"
          selection-behavior="replace"
          highlight-on-hover
          class="listbox"
          @update:model-value="pick"
        >
          <div class="ui-control search">
            <Icon
              :name="ICONS.search"
              size="16"
            />
            <ListboxFilter
              v-model="query"
              auto-focus
              :aria-label="t('overlay.search')"
              :placeholder="t('overlay.search')"
            />
          </div>
          <ListboxContent class="options">
            <ListboxGroup>
              <ListboxGroupLabel
                v-if="groupLabel"
                class="type-mono-label group-label"
              >
                {{ groupLabel }}
              </ListboxGroupLabel>
              <ListboxItem
                v-for="o in shown"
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
                />
                <span class="label">{{ o.label }}</span>
                <ListboxItemIndicator class="check">
                  <Icon
                    :name="ICONS.check"
                    size="16"
                  />
                </ListboxItemIndicator>
              </ListboxItem>
            </ListboxGroup>
          </ListboxContent>
          <p
            v-if="!shown.length"
            class="note"
            role="status"
          >
            {{ t('overlay.noResults') }}
          </p>
          <p
            v-if="hint"
            class="note"
          >
            {{ hint }}
          </p>
        </ListboxRoot>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<!-- Not scoped: the menu renders at the end of <body>. -->
<style>
.ui-combobox-menu {
  width: max(240px, var(--reka-popover-trigger-width));
  max-width: var(--reka-popover-content-available-width);
  max-height: var(--reka-popover-content-available-height);
  display: flex;
  flex-direction: column;
}
.ui-combobox-menu .listbox {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-height: 0;
}
.ui-combobox-menu .options { flex: 1; min-height: 0; overflow-y: auto; }
.ui-combobox-menu .group-label { display: block; margin-bottom: var(--space-4); color: var(--text-secondary); }
.ui-combobox-menu .ui-menu-item + .ui-menu-item { margin-top: var(--space-4); }
.ui-combobox-menu .note { margin: 0; color: var(--text-secondary); font: var(--type-body-sm); }
</style>
