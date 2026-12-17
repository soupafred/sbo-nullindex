<script setup lang="ts">
// Company and service switcher (design system › Shell). The button at the top of the
// sidebar: company avatar and name, the active service under it, and chevrons. It only
// opens and closes the switcher list (v-model:open); the list itself is separate. The list
// is a menu (pick and go); locked services are disabled with an "Ask an admin" tooltip.
// Leave out `service` when the company has one service: the service line is hidden.
// Long names are cut with an ellipsis; the full name shows on hover.
const { company, service = undefined, controls = undefined } = defineProps<{
  company: string
  /** The active service's name, already translated. */
  service?: string
  /** Id of the list this button opens, once it exists. */
  controls?: string
}>()

const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <button
    type="button"
    :class="['switcher', { open }]"
    aria-haspopup="menu"
    :aria-expanded="open"
    :aria-controls="open ? controls : undefined"
    @click="open = !open"
  >
    <UiAvatar
      :name="company"
      kind="company"
      :size="32"
    />
    <span class="text">
      <span
        class="company"
        @pointerenter="titleIfTruncated($event, company)"
      >{{ company }}</span>
      <span
        v-if="service"
        class="service"
      >
        <span class="mark" />
        <span
          class="service-name type-mono-label"
          @pointerenter="titleIfTruncated($event, service)"
        >{{ service }}</span>
      </span>
    </span>
    <Icon
      :name="ICONS.chevronsUpDown"
      size="16"
      class="chevrons"
    />
  </button>
</template>

<style scoped>
.switcher {
  display: flex;
  align-items: center;
  gap: var(--space-12);
  width: 100%;
  padding: var(--space-8);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  background: var(--bg-default);
  color: var(--text-primary);
  text-align: start;
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--easing-standard);
}
/* Open: the hover fill and the normal border; keyboard focus adds the usual ring. */
.open { background: var(--action-secondary); }
@media (hover: hover) {
  .switcher:hover { background: var(--action-secondary); }
}

.text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}
.company, .service-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.company { font: var(--type-label-lg-strong); }
.service {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  min-width: 0;
  color: var(--text-secondary);
}
/* Service mark: a 6 × 6 mint square. */
.mark {
  flex: none;
  width: var(--space-6);
  height: var(--space-6);
  border-radius: 1px;
  background: var(--accent-default);
}
.chevrons { flex: none; }
</style>
