<script setup lang="ts">
// Style Guide › Inline alert. Only Info is drawn in an approved screen so far.
defineProps<{ title: string, text: string }>()
</script>

<template>
  <div
    class="alert"
    role="status"
  >
    <Icon
      :name="ICONS.info"
      size="16"
    />
    <div>
      <p class="title">
        {{ title }}
      </p>
      <p>{{ text }}</p>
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
.alert > :first-child { flex: none; }
.alert div { display: flex; flex-direction: column; gap: var(--space-2); }
p { margin: 0; color: var(--text-secondary); font: var(--type-body-sm); }
.title { color: var(--text-primary); font: var(--type-label-md-strong); }
</style>
