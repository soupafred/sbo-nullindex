<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'

/*
 * Popover (design system › Overlays). A small anchored panel for context or one quick
 * decision: bold title, a short text, at most two small buttons. No forms: anything with a
 * field goes in UiDialog or UiDrawer. Closes on Escape and outside click; focus returns to
 * the opener.
 *
 *   <UiPopover :title :text>
 *     <UiButton>…</UiButton>                    the opener, exactly one button
 *     <template #actions="{ close }">…</template>  small ghost + small primary
 *   </UiPopover>
 */
const { title = undefined, side = 'bottom', align = 'start' } = defineProps<{
  title?: string
  text: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
}>()
const open = defineModel<boolean>('open', { default: false })
const titleId = useId()

// Reka names the panel after its opener; the title says more, so point at it instead.
function nameByTitle(el: unknown) {
  if (el instanceof HTMLElement) el.closest('[role="dialog"]')?.setAttribute('aria-labelledby', titleId)
}

function close() {
  open.value = false
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger as-child>
      <slot />
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        class="ui-popup ui-popover"
        :side="side"
        :align="align"
        :side-offset="4"
        :collision-padding="8"
      >
        <p
          v-if="title"
          :id="titleId"
          :ref="nameByTitle"
          class="title"
        >
          {{ title }}
        </p>
        <p class="text">
          {{ text }}
        </p>
        <div
          v-if="$slots.actions"
          class="actions"
        >
          <slot
            name="actions"
            :close="close"
          />
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<!-- Not scoped: the panel renders at the end of <body>. -->
<style>
.ui-popover {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  width: 320px;
  max-width: var(--reka-popover-content-available-width);
  padding: var(--space-16);
}
.ui-popover p { margin: 0; }
.ui-popover .title { font: var(--type-label-lg-strong); }
.ui-popover .text { color: var(--text-secondary); font: var(--type-body-md); }
.ui-popover .actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--space-8); padding-top: var(--space-4); }
</style>
