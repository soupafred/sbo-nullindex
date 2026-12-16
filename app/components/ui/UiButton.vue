<script setup lang="ts">
import { NuxtLink } from '#components'

// Style Guide › Button. One primary per view. Labels are verb + noun in Start Case.
const { variant = 'primary', type = 'button', to = undefined, loading = false } = defineProps<{
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  type?: 'button' | 'submit'
  to?: string
  loading?: boolean
}>()
</script>

<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    :type="to ? undefined : type"
    :disabled="!to && loading ? true : undefined"
    :aria-busy="loading || undefined"
    :class="['button', variant]"
  >
    <slot />
  </component>
</template>

<style scoped>
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-6);
  height: var(--size-control-md);
  padding: 0 var(--space-16);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font: var(--type-label-lg-strong);
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--easing-standard);
}
.button:disabled { background: var(--action-disabled); color: var(--text-disabled); cursor: default; }

.primary { background: var(--action-primary); color: var(--action-on-primary); }
.primary:hover:enabled, a.primary:hover { background: var(--action-primary-hover); }
.primary:active:enabled, a.primary:active { background: var(--action-primary-pressed); }

.secondary { background: var(--action-secondary); color: var(--action-on-secondary); }
.secondary:hover:enabled, a.secondary:hover { background: var(--action-secondary-hover); }
.secondary:active:enabled, a.secondary:active { background: var(--action-secondary-pressed); }

.outline, .ghost { background: transparent; color: var(--text-primary); }
.outline { border-color: var(--border-default); }
.outline:hover:enabled, .ghost:hover:enabled,
a.outline:hover, a.ghost:hover { background: var(--action-secondary); }
</style>
