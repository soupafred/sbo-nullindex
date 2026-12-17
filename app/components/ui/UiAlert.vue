<script setup lang="ts">
/*
 * Inline alert (design system › Overlays). A problem or note about one area: inside a page,
 * card or form. Status tint, thin border, 16 icon, bold title and a short message; status
 * is never shown by color alone. Optional small action in the `action` slot, an outline
 * small UiButton such as "Update Bank Details" or "Try Again".
 * For the whole page use UiPageBanner; for quick confirmations with Undo, a toast.
 * Danger is announced at once (alert); the other kinds politely (status).
 */
const { kind = 'info' } = defineProps<{
  kind?: 'info' | 'success' | 'warning' | 'danger'
  title: string
  text: string
}>()

const ICON = { info: ICONS.info, success: ICONS.success, warning: ICONS.warning, danger: ICONS.error }
</script>

<template>
  <div
    :class="['alert', kind]"
    :role="kind === 'danger' ? 'alert' : 'status'"
  >
    <Icon
      :name="ICON[kind]"
      size="16"
      class="icon"
    />
    <div class="text">
      <p class="title">
        {{ title }}
      </p>
      <p>{{ text }}</p>
    </div>
    <div
      v-if="$slots.action"
      class="action"
    >
      <slot name="action" />
    </div>
  </div>
</template>

<style scoped>
.alert {
  display: flex;
  align-items: flex-start;
  gap: var(--space-12);
  padding: var(--space-12) var(--space-16);
  border: 1px solid var(--status-info-border);
  border-radius: var(--radius-md);
  background: var(--status-info-tint);
  color: var(--status-info-text);
}
.success { border-color: var(--status-success-border); background: var(--status-success-tint); color: var(--status-success-text); }
.warning { border-color: var(--status-warning-border); background: var(--status-warning-tint); color: var(--status-warning-text); }
.danger { border-color: var(--status-danger-border); background: var(--status-danger-tint); color: var(--status-danger-text); }
.icon { flex: none; }
.text { display: flex; flex: 1; flex-direction: column; gap: var(--space-2); min-width: 0; }
p { margin: 0; color: var(--text-secondary); font: var(--type-body-sm); }
.title { color: var(--text-primary); font: var(--type-label-md-strong); }
.action { display: flex; flex: none; gap: var(--space-8); }
</style>
