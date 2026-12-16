<script setup lang="ts">
// Content side of the auth card: optional status tile, heading, then the screen's own parts.
const { tone = 'neutral', icon = undefined, compact = false } = defineProps<{
  title: string
  text: string
  icon?: string
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger'
  /** 40 padding instead of 48, for the wider company list. */
  compact?: boolean
}>()
</script>

<template>
  <section :class="['panel', { compact }]">
    <slot name="lead">
      <span
        v-if="icon"
        :class="['tile', tone]"
      >
        <Icon
          :name="icon"
          size="20"
        />
      </span>
    </slot>
    <header>
      <h1 class="type-heading-lg">
        {{ title }}
      </h1>
      <p>{{ text }}</p>
    </header>
    <slot />
  </section>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-24);
  min-width: 0;
  padding: var(--space-24);
}
header { display: flex; flex-direction: column; gap: var(--space-4); }
h1, p { margin: 0; }
header p { color: var(--text-secondary); }
.tile {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  justify-content: center;
  width: var(--space-40);
  height: var(--space-40);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
}
.info { border-color: var(--status-info-border); background: var(--status-info-tint); color: var(--status-info-text); }
.success { border-color: var(--status-success-border); background: var(--status-success-tint); color: var(--status-success-text); }
.warning { border-color: var(--status-warning-border); background: var(--status-warning-tint); color: var(--status-warning-text); }
.danger { border-color: var(--status-danger-border); background: var(--status-danger-tint); color: var(--status-danger-text); }

@media (min-width: 768px) { .panel { padding: var(--space-32); } }
@media (min-width: 1024px) {
  .panel { padding: var(--space-48); }
  .panel.compact { padding: var(--space-40); }
}
</style>
