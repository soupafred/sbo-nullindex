<script setup lang="ts">
// Landing › Service card: eyebrow, service name and a one-line description, on a raised card.
defineProps<{ eyebrow: string, name: string, text: string }>()
</script>

<template>
  <article class="service-card">
    <p class="type-mono-label eyebrow">
      {{ eyebrow }}
    </p>
    <h3 class="type-heading-lg">
      {{ name }}
    </h3>
    <p class="text">
      {{ text }}
    </p>
  </article>
</template>

<style scoped>
.service-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  min-width: 0;
  padding: var(--space-32);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  background: var(--bg-raised);
  box-shadow: var(--elevation-sm);
}
p, h3 { margin: 0; }
.eyebrow, .text { color: var(--text-secondary); }
h3 { color: var(--text-primary); }
.text { font: var(--type-body-lg); }
</style>
