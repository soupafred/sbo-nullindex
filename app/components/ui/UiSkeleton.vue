<script setup lang="ts">
/*
 * Skeleton (design system › Feedback). A placeholder that matches the real layout
 * while it loads (first load over 300 ms); never a spinner over a whole page. Sizes are the
 * design defaults: set width and height from the parent to match the real content, and keep
 * row heights equal to the real rows. Put aria-busy="true" on the area that is loading:
 * skeletons themselves are hidden from assistive tech.
 */
const { shape = 'line' } = defineProps<{ shape?: 'line' | 'circle' | 'block' }>()
</script>

<template>
  <span
    :class="['skeleton', shape]"
    aria-hidden="true"
  />
</template>

<style scoped>
.skeleton {
  position: relative;
  display: block;
  flex: none;
  overflow: hidden;
  background: var(--bg-skeleton);
}
.line { width: 160px; height: 12px; border-radius: var(--radius-xs); }
.circle { width: 32px; height: 32px; border-radius: var(--radius-full); }
.block { width: 240px; height: 96px; border-radius: var(--radius-md); }

/* Shimmer sweep (Motion: 1400 ms, linear loop). Static with reduced motion. */
.skeleton::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--bg-skeleton-shimmer) 50%, transparent), transparent);
  transform: translateX(-100%);
  animation: shimmer var(--duration-shimmer) var(--easing-linear) infinite;
}
@keyframes shimmer { to { transform: translateX(100%); } }
@media (prefers-reduced-motion: reduce) {
  .skeleton::after { display: none; }
}
</style>
