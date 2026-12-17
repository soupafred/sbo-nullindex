<script setup lang="ts">
/*
 * Page banner (design system › Feedback). The whole page failed or is limited
 * (page failed to load, account issues). Say what happened and what to do; a danger banner
 * always offers Try Again or a next step. Put one secondary UiButton in the default slot,
 * e.g. <UiButton variant="secondary" :icon="ICONS.refresh">Try Again</UiButton>.
 * For a problem in one area of a page use UiAlert; for form problems, the field error.
 */
const { kind } = defineProps<{
  kind: 'danger' | 'warning' | 'info'
  title: string
  text: string
}>()

const ICON = { danger: ICONS.error, warning: ICONS.warning, info: ICONS.info }
</script>

<template>
  <div
    :class="['banner', kind]"
    :role="kind === 'danger' ? 'alert' : 'status'"
  >
    <Icon
      :name="ICON[kind]"
      size="20"
      class="icon"
    />
    <div class="text">
      <p class="title">
        {{ title }}
      </p>
      <p>{{ text }}</p>
    </div>
    <div
      v-if="$slots.default"
      class="action"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped>
.banner {
  display: flex;
  align-items: center;
  gap: var(--space-12);
  padding: var(--space-12) var(--space-12) var(--space-12) var(--space-16);
  border: 1px solid;
  border-radius: var(--radius-md);
}
.danger { border-color: var(--status-danger-border); background: var(--status-danger-tint); color: var(--status-danger-text); }
.warning { border-color: var(--status-warning-border); background: var(--status-warning-tint); color: var(--status-warning-text); }
.info { border-color: var(--status-info-border); background: var(--status-info-tint); color: var(--status-info-text); }
.icon { flex: none; }
.text { display: flex; flex: 1; flex-direction: column; gap: var(--space-2); min-width: 0; }
p { margin: 0; color: var(--text-secondary); font: var(--type-body-sm); }
.title { color: var(--text-primary); font: var(--type-label-lg-strong); }
.action { flex: none; }
</style>
