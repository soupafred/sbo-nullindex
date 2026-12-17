<script setup lang="ts" generic="T extends string">
import type { MenuAction } from '~/types/Menu'
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger } from 'reka-ui'

/*
 * Actions menu (design system › Overlays). Secondary row and page actions behind a "more"
 * button. Items are icon + label (Start Case, verb first); explain a disabled item in its
 * label, e.g. "Archive (event is live)". Danger items always go last, after a divider, so
 * they are moved there whatever the order given.
 *
 *   <UiMenu :items="items" @select="run">
 *     <UiIconButton :icon="ICONS.more" :label="t('...')" />
 *   </UiMenu>
 *
 * The default slot is the opener: exactly one button. Focus returns to it on close.
 */
const { items, align = 'end' } = defineProps<{
  items: MenuAction<T>[]
  align?: 'start' | 'end'
}>()
const emit = defineEmits<{ select: [value: T] }>()
const open = defineModel<boolean>('open', { default: false })

const safe = computed(() => items.filter(i => !i.danger))
const danger = computed(() => items.filter(i => i.danger))
</script>

<template>
  <DropdownMenuRoot
    v-model:open="open"
    :modal="false"
  >
    <DropdownMenuTrigger as-child>
      <slot />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        class="ui-popup ui-menu ui-actions-menu"
        :align="align"
        :side-offset="4"
        :collision-padding="8"
      >
        <template
          v-for="(group, g) in [safe, danger]"
          :key="g"
        >
          <DropdownMenuSeparator
            v-if="g === 1 && safe.length && danger.length"
            class="ui-menu-separator"
          />
          <DropdownMenuItem
            v-for="item in group"
            :key="item.value"
            :disabled="item.disabled"
            :class="['ui-menu-item', { danger: item.danger }]"
            @select="emit('select', item.value)"
          >
            <Icon
              v-if="item.icon"
              :name="item.icon"
              size="16"
            />
            <span class="label">{{ item.label }}</span>
          </DropdownMenuItem>
        </template>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<!-- Not scoped: the menu renders at the end of <body>. -->
<style>
.ui-actions-menu {
  max-width: var(--reka-dropdown-menu-content-available-width);
  max-height: var(--reka-dropdown-menu-content-available-height);
  overflow-y: auto;
}
</style>
