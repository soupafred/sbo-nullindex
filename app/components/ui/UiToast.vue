<script setup lang="ts">
import type { ToastKind } from '~/composables/useToast'

/*
 * Toast (design system › Feedback). Shown by <UiToastRegion> through useToast();
 * don't place it in pages. Inverse surface in both modes; the action is inverse text,
 * semibold and underlined; the close button is always there.
 * Action and close are plain buttons, not UiButton: they are text and a 16 icon on the
 * inverse surface, which UiButton's variants don't draw.
 */
const { kind, actionLabel = undefined } = defineProps<{
  kind: ToastKind
  message: string
  actionLabel?: string
}>()
const emit = defineEmits<{ action: [], close: [] }>()
const { t } = useI18n()

const ICON = { success: ICONS.success, error: ICONS.error, info: ICONS.info }

// 6 s (Motion › toast visible), paused while hovered or focused so Undo can't run out
// under the pointer. Errors stay until closed.
const VISIBLE_MS = 6000
let remaining = VISIBLE_MS
let startedAt = 0
let timer: ReturnType<typeof setTimeout> | undefined
let hovered = false
let focused = false

function start() {
  if (kind === 'error' || timer || hovered || focused) return
  startedAt = Date.now()
  timer = setTimeout(() => emit('close'), remaining)
}
function pause() {
  if (!timer) return
  clearTimeout(timer)
  timer = undefined
  remaining -= Date.now() - startedAt
}
function setHovered(value: boolean) {
  hovered = value
  if (value) pause()
  else start()
}
function setFocused(value: boolean) {
  focused = value
  if (value) pause()
  else start()
}

onMounted(start)
onBeforeUnmount(pause)
</script>

<template>
  <div
    class="toast"
    @mouseenter="setHovered(true)"
    @mouseleave="setHovered(false)"
    @focusin="setFocused(true)"
    @focusout="setFocused(false)"
  >
    <span :class="['icon', kind]">
      <Icon
        :name="ICON[kind]"
        size="16"
      />
    </span>
    <p>{{ message }}</p>
    <button
      v-if="actionLabel"
      type="button"
      class="action"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </button>
    <button
      type="button"
      class="close"
      :aria-label="t('feedback.close')"
      @click="emit('close')"
    >
      <Icon
        :name="ICONS.close"
        size="16"
      />
    </button>
  </div>
</template>

<style scoped>
.toast {
  display: flex;
  align-items: center;
  gap: var(--space-12);
  width: 400px;
  max-width: 100%;
  padding: var(--space-12) var(--space-12) var(--space-12) var(--space-16);
  border-radius: var(--radius-md);
  background: var(--bg-inverse);
  box-shadow: var(--elevation-lg);
  color: var(--text-inverse);
}
.icon { display: flex; flex: none; }
.success { color: var(--status-success-on-inverse); }
.error { color: var(--status-danger-on-inverse); }
.info { color: var(--status-info-on-inverse); }
p { flex: 1; min-width: 0; margin: 0; font: var(--type-body-md); }
button {
  flex: none;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
}
/* The usual ink focus ring would vanish on the ink toast in light mode. */
button:focus-visible { outline-color: var(--text-inverse); }
.action { font: var(--type-label-lg-strong); text-decoration: underline; white-space: nowrap; }
/* 16 icon in a 24 target (minimum target size), without moving the layout. */
.close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin: -4px;
  border-radius: var(--radius-xs);
  color: var(--text-disabled);
}
</style>
