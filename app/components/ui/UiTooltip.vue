<script setup lang="ts">
import { TooltipArrow, TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from 'reka-ui'

// Figma › Components › Tooltip. One short line, no links or actions. Wrap exactly one focusable
// element. UiIconButton already has one; also use it for truncated text and IDs.
const { side = 'top' } = defineProps<{ text: string, side?: 'top' | 'bottom' | 'left' | 'right' }>()
</script>

<template>
  <!-- 400 ms = the delay/tooltip token. -->
  <TooltipProvider
    :delay-duration="400"
    disable-hoverable-content
  >
    <TooltipRoot>
      <TooltipTrigger as-child>
        <slot />
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent
          class="ui-tooltip"
          :side="side"
          :side-offset="4"
          :collision-padding="8"
        >
          {{ text }}
          <TooltipArrow
            class="ui-tooltip-arrow"
            :width="10"
            :height="5"
          />
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>

<!-- Not scoped: the bubble renders at the end of <body>. -->
<style>
.ui-tooltip {
  z-index: 100;
  padding: var(--space-4) var(--space-8);
  border-radius: var(--radius-sm);
  background: var(--bg-inverse);
  box-shadow: var(--elevation-md);
  color: var(--text-inverse);
  font: var(--type-body-sm);
  white-space: nowrap;
  pointer-events: none;
  animation: ui-tooltip-in var(--duration-base) var(--easing-enter);
}
.ui-tooltip-arrow { fill: var(--bg-inverse); }
@keyframes ui-tooltip-in { from { opacity: 0; transform: translateY(4px); } }
@media (prefers-reduced-motion: reduce) {
  .ui-tooltip { animation: ui-tooltip-fade var(--duration-fast) linear; }
}
@keyframes ui-tooltip-fade { from { opacity: 0; } }
</style>
