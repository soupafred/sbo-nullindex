<script setup lang="ts">
import type { Toast } from '~/composables/useToast'

// Where useToast() toasts appear: bottom right (bottom left would cover the sidebar's
// account and settings), newest nearest the corner. Mounted once in app.vue, so the polite
// live region exists before the first toast arrives.
const { t } = useI18n()
const { toasts, dismiss } = useToast()

function runAction(toast: Toast) {
  toast.action?.onClick()
  dismiss(toast.id)
}
</script>

<template>
  <section
    class="region"
    :aria-label="t('feedback.notifications')"
  >
    <TransitionGroup
      tag="ol"
      aria-live="polite"
      aria-relevant="additions"
    >
      <li
        v-for="toast in toasts"
        :key="toast.id"
      >
        <UiToast
          :kind="toast.kind"
          :message="toast.message"
          :action-label="toast.action?.label"
          @action="runAction(toast)"
          @close="dismiss(toast.id)"
        />
      </li>
    </TransitionGroup>
  </section>
</template>

<style scoped>
.region {
  position: fixed;
  right: var(--space-24);
  bottom: var(--space-24);
  z-index: 100;
  width: min(400px, 100vw - 2 * var(--space-24));
  pointer-events: none;
}
ol {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  margin: 0;
  padding: 0;
  list-style: none;
}
li { pointer-events: auto; }

/* Rise 8px + fade in (moderate, enter); fade out (fast, exit). */
.v-enter-active { transition: opacity var(--duration-moderate) var(--easing-enter), transform var(--duration-moderate) var(--easing-enter); }
.v-leave-active { transition: opacity var(--duration-fast) var(--easing-exit); }
.v-enter-from { opacity: 0; transform: translateY(8px); }
.v-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .v-enter-active { transition: opacity var(--duration-fast) linear; }
  .v-enter-from { transform: none; }
}
</style>
