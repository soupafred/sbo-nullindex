<script setup lang="ts">
// Figma › Components › Avatar. A person is a circle, a company a rounded square. Initials only.
const { size = 32 } = defineProps<{ name: string, kind: 'person' | 'company', size?: 24 | 32 | 40 }>()
</script>

<template>
  <span
    :class="['avatar', kind, `size-${size}`]"
    aria-hidden="true"
  >{{ initials(name) }}</span>
</template>

<style scoped>
.avatar {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
}
.size-24 { width: var(--space-24); height: var(--space-24); border-radius: var(--radius-sm); font: var(--type-label-sm); }
.size-32 { width: var(--space-32); height: var(--space-32); font: var(--type-label-md-strong); }
.size-40 { width: var(--space-40); height: var(--space-40); font: var(--type-label-lg-strong); }
.person { border-radius: var(--radius-full); background: var(--action-secondary); color: var(--text-primary); }
.company { background: var(--bg-inverse); color: var(--text-inverse); }
</style>
