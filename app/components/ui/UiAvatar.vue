<script setup lang="ts">
// Style Guide › Avatar: a person is a circle, a company a rounded square. Initials only.
defineProps<{ name: string, kind: 'person' | 'company' }>()
</script>

<template>
  <span
    :class="['avatar', kind]"
    aria-hidden="true"
  >{{ initials(name) }}</span>
</template>

<style scoped>
.avatar {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--space-32);
  height: var(--space-32);
  font: var(--type-label-md-strong);
}
.person { border-radius: var(--radius-full); background: var(--accent-subtle); color: var(--text-primary); }
.company { border-radius: var(--radius-md); background: var(--bg-inverse); color: var(--text-inverse); }
</style>
