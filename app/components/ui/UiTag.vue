<template>
  <span class="tag"><slot /></span>
</template>

<style scoped>
/* Style Guide › Tag: labels a record. Never a status color; that's a badge. */
.tag {
  display: inline-flex;
  align-items: center;
  height: var(--space-24);
  padding: 0 var(--space-8);
  border-radius: var(--radius-sm);
  background: var(--action-secondary);
  color: var(--text-primary);
  font: var(--type-label-sm);
  white-space: nowrap;
}
</style>
