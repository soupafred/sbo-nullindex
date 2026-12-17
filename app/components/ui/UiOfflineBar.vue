<script setup lang="ts">
/*
 * Offline bar (design system › Feedback). Slim bar above the whole app, full
 * width, while offline or syncing. People keep working offline; changes are queued and
 * synced when the connection is back. Going offline is announced at once (alert
 * region); syncing and synced are announced politely (status region).
 */
const { state, pending = 0 } = defineProps<{
  state: 'offline' | 'syncing' | 'synced'
  /** Changes waiting to sync, shown while syncing. */
  pending?: number
}>()

const { t } = useI18n()
const { number } = useFormat()

const ICON = { offline: ICONS.offline, syncing: ICONS.refresh, synced: ICONS.success }
const message = computed(() => state === 'syncing'
  ? t('feedback.syncing', { count: number(pending) }, pending)
  : t(`feedback.${state}`))
</script>

<template>
  <div
    :class="['bar', state]"
    :role="state === 'offline' ? 'alert' : 'status'"
  >
    <Icon
      :name="ICON[state]"
      size="16"
      class="icon"
    />
    <p>{{ message }}</p>
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-8);
  min-height: 32px;
  padding: var(--space-6) var(--space-16);
  border-bottom: 1px solid;
}
.offline { border-color: var(--status-warning-border); background: var(--status-warning-tint); color: var(--status-warning-text); }
.syncing { border-color: var(--status-info-border); background: var(--status-info-tint); color: var(--status-info-text); }
.synced { border-color: var(--status-success-border); background: var(--status-success-tint); color: var(--status-success-text); }
.icon { flex: none; }
p { margin: 0; color: var(--text-primary); font: var(--type-label-md); }
</style>
