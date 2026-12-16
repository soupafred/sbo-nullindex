<script setup lang="ts">
// Style Guide › Badge (soft): tint, thin border and a dot. Labels are one or two words.
defineProps<{ kind: 'neutral' | 'success' | 'warning' | 'danger' | 'info' }>()
</script>

<template>
  <span :class="['badge', kind]"><slot /></span>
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
.badge::before { content: ""; width: 6px; height: 6px; border-radius: var(--radius-full); background: var(--tone); }
.success { --tone: var(--status-success-default); border-color: var(--status-success-border); background: var(--status-success-tint); color: var(--status-success-text); }
.warning { --tone: var(--status-warning-default); border-color: var(--status-warning-border); background: var(--status-warning-tint); color: var(--status-warning-text); }
.danger { --tone: var(--status-danger-default); border-color: var(--status-danger-border); background: var(--status-danger-tint); color: var(--status-danger-text); }
.info { --tone: var(--status-info-default); border-color: var(--status-info-border); background: var(--status-info-tint); color: var(--status-info-text); }
</style>
