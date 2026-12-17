<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/*
 * Breadcrumbs (design system › Navigation). Live in the top bar: service / section / record.
 * The last item is the current page and is never a link. `back` adds an outline back button
 * in front, for focused forms and detail pages.
 */
export interface BreadcrumbItem {
  label: string
  /** Leave out on the last item (the current page). */
  to?: RouteLocationRaw
}

defineProps<{
  items: BreadcrumbItem[]
  /** Where the back button goes; leave out for no back button. A path string. */
  back?: string
}>()

const { t } = useI18n()
</script>

<template>
  <nav
    class="breadcrumbs"
    :aria-label="t('navigation.breadcrumbs')"
  >
    <UiIconButton
      v-if="back"
      :icon="ICONS.arrowLeft"
      :label="t('navigation.back')"
      variant="outline"
      :to="back"
    />
    <ol>
      <li
        v-for="(item, i) in items"
        :key="i"
      >
        <span
          v-if="i > 0"
          class="separator"
          aria-hidden="true"
        >/</span>
        <span
          v-if="i === items.length - 1"
          class="current"
          aria-current="page"
        >{{ item.label }}</span>
        <NuxtLink
          v-else-if="item.to !== undefined"
          :to="item.to"
          class="link"
        >
          {{ item.label }}
        </NuxtLink>
        <span
          v-else
          class="link"
        >{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.breadcrumbs {
  display: flex;
  align-items: center;
  gap: var(--space-8);
  min-width: 0;
}
ol {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-8);
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  display: flex;
  align-items: center;
  gap: var(--space-8);
  min-width: 0;
}
.link {
  color: var(--text-secondary);
  font: var(--type-body-md);
  text-decoration: none;
  white-space: nowrap;
  transition: color var(--duration-fast) var(--easing-standard);
}
@media (hover: hover) {
  a.link:hover { color: var(--text-primary); }
}
.separator { color: var(--text-disabled); font: var(--type-body-md); }
.current { color: var(--text-primary); font: var(--type-label-lg-strong); }
</style>
