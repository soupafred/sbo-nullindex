<script setup lang="ts">
import { NuxtLink } from '#components'

/*
 * Figma › Components › Button (v1.0). Usage rules:
 * - One primary per view. Secondary supports it, outline in toolbars and on cards, ghost for
 *   Cancel, row actions and top bar icons, danger only for destructive actions (confirm first).
 * - Labels are verb-first in Start Case: "Create Event", never "OK" or "Submit".
 * - Small only in dense toolbars, filters and table headers. One size per group, 8 apart.
 * - Disabled: say why nearby. Prefer validating on click over a disabled submit.
 * For a button with only an icon use UiIconButton.
 */
const {
  variant = 'primary',
  size = 'default',
  type = 'button',
  icon = undefined,
  trailingIcon = undefined,
  to = undefined,
  disabled = false,
  loading = false,
} = defineProps<{
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'default' | 'small'
  type?: 'button' | 'submit'
  /** Before the label, for clear actions (Create, Export). Use ICONS. */
  icon?: string
  /** After the label, for menus and steps (chevron-down, arrow-right). Use ICONS. */
  trailingIcon?: string
  /** Renders a link that looks like a button. */
  to?: string
  disabled?: boolean
  /** Shows a spinner, keeps the width and blocks repeat clicks. */
  loading?: boolean
}>()

const isLink = computed(() => !!to && !disabled)

// A loading button stays focusable (a disabled one would drop keyboard focus), so clicks,
// including the one Enter sends to a submit button, are stopped here instead.
function blockWhileLoading(event: MouseEvent) {
  if (!loading) return
  event.preventDefault()
  event.stopImmediatePropagation()
}
</script>

<template>
  <component
    :is="isLink ? NuxtLink : 'button'"
    :to="isLink ? to : undefined"
    :type="isLink ? undefined : type"
    :disabled="disabled || undefined"
    :aria-disabled="loading || undefined"
    :aria-busy="loading || undefined"
    :class="['button', variant, size, { loading }]"
    @click.capture="blockWhileLoading"
  >
    <Icon
      v-if="icon"
      :name="icon"
      size="16"
      class="part"
    />
    <span
      v-if="$slots.default"
      class="part"
    ><slot /></span>
    <Icon
      v-if="trailingIcon"
      :name="trailingIcon"
      size="16"
      class="part"
    />
    <UiSpinner
      v-if="loading"
      :size="16"
      class="loader"
    />
  </component>
</template>

<style scoped>
.button {
  --border-width: 0px;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-6);
  height: var(--size-control-md);
  padding: 0 var(--space-16);
  border: var(--border-width) solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  font: var(--type-label-lg-strong);
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition-duration: var(--duration-fast);
  transition-property: background-color, border-color;
  transition-timing-function: var(--easing-standard);
}
.small { height: var(--size-control-sm); padding: 0 var(--space-12); font: var(--type-label-md-strong); }
.part { flex: none; }

.primary { background: var(--action-primary); color: var(--action-on-primary); }
.secondary { background: var(--action-secondary); color: var(--action-on-secondary); }
.outline { --border-width: 1px; border-color: var(--border-default); color: var(--text-primary); }
.ghost { color: var(--text-primary); }
.danger { background: var(--status-danger-solid); color: var(--status-danger-on); }

/* Only where a pointer can hover, so a tap on a tablet doesn't leave the button highlighted. */
@media (hover: hover) {
  .primary:hover { background: var(--action-primary-hover); }
  .secondary:hover { background: var(--action-secondary-hover); }
  .outline:hover { border-color: var(--border-strong); background: var(--action-secondary); }
  .ghost:hover { background: var(--action-secondary); }
  .danger:hover { background: var(--status-danger-hover); }
}
.primary:active { background: var(--action-primary-pressed); }
.secondary:active { background: var(--action-secondary-pressed); }
.outline:active { border-color: var(--border-strong); background: var(--action-secondary-hover); }
.ghost:active { background: var(--action-secondary-hover); }
.danger:active { background: var(--status-danger-pressed); }

.button:disabled { background: var(--action-disabled); color: var(--text-disabled); cursor: not-allowed; }
.outline:disabled, .ghost:disabled { background: transparent; }
.outline:disabled { border-color: var(--border-default); }

/* Loading looks like the default state, whatever the pointer does. */
.loading { cursor: default; pointer-events: none; }
.loading .part { opacity: 0; }
.loader { position: absolute; inset: 0; margin: auto; }
</style>
