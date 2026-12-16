<script setup lang="ts">
// Figma › Components › Badge. Labels are one or two words. Soft for every status in tables and
// lists; solid for at most one status per view. Live is always solid.
defineProps<{ kind: 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'live', solid?: boolean }>()
</script>

<template>
  <span :class="['badge', kind, { 'solid': solid, 'type-mono-label': kind === 'live' }]">
    <Icon
      v-if="kind === 'live'"
      :name="ICONS.retroLive"
      size="12"
    />
    <slot />
  </span>
</template>

<style scoped>
.badge {
  --tone: var(--text-secondary);
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: var(--space-4);
  height: 22px;
  padding: 0 var(--space-8);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-full);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font: var(--type-label-sm);
  white-space: nowrap;
}
.badge:not(.live)::before { content: ""; width: 6px; height: 6px; border-radius: var(--radius-full); background: var(--tone); }
.success { --tone: var(--status-success-default); border-color: var(--status-success-border); background: var(--status-success-tint); color: var(--status-success-text); }
.warning { --tone: var(--status-warning-default); border-color: var(--status-warning-border); background: var(--status-warning-tint); color: var(--status-warning-text); }
.danger { --tone: var(--status-danger-default); border-color: var(--status-danger-border); background: var(--status-danger-tint); color: var(--status-danger-text); }
.info { --tone: var(--status-info-default); border-color: var(--status-info-border); background: var(--status-info-tint); color: var(--status-info-text); }

.solid, .live { border: 0; }
.solid { --tone: currentColor; background: var(--bg-inverse); color: var(--text-inverse); }
.solid.success { background: var(--status-success-default); color: var(--status-success-on); }
.solid.warning { background: var(--status-warning-default); color: var(--status-warning-on); }
.solid.danger { background: var(--status-danger-solid); color: var(--status-danger-on); }
.solid.info { background: var(--status-info-solid); color: var(--status-info-on); }
.badge.live { background: var(--accent-default); color: var(--accent-on); font: var(--type-mono-label); }
.badge.live:lang(km) { font: var(--type-label-sm); }
</style>
