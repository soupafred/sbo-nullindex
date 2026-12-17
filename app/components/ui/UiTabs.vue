<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/*
 * Tabs (design system › Navigation). Sibling views of one record or area (Event: Overview,
 * Ticket Types, Orders, Promotions). At most 6 tabs; sub-modules of a service stay in the
 * sidebar, and tabs never change the service.
 * - Labels are 1 or 2 words in Start Case. An optional count sits in a pill after the label.
 * - Give every item a `to` to get links (record sub-routes, one URL per tab). The active tab
 *   is the one whose path is the longest match for the current route, unless v-model says.
 * - Without `to` the tabs switch local views: bind v-model and put the views in the default
 *   slot, which receives the active `value` and is rendered as the tab panel.
 * - Arrow keys, Home and End move between local tabs and select them.
 */
export interface TabItem {
  value: string
  label: string
  /** Shown in a pill after the label, formatted with Latin digits. */
  count?: number
  disabled?: boolean
  to?: RouteLocationRaw
}

const { items, label } = defineProps<{
  items: TabItem[]
  /** Accessible name of the tab list, e.g. the record's name. */
  label: string
}>()
const model = defineModel<string>()

const format = useFormat()
const route = useRoute()
const router = useRouter()
const id = useId()

const isLinks = computed(() => items.some(item => item.to !== undefined))

const active = computed(() => {
  if (model.value !== undefined) return model.value
  if (!isLinks.value) return items.find(item => !item.disabled)?.value
  let best: string | undefined
  let bestLength = -1
  for (const item of items) {
    if (item.to === undefined) continue
    const path = router.resolve(item.to).path.replace(/\/$/, '')
    const matches = route.path === path || route.path === `${path}/` || route.path.startsWith(`${path}/`)
    if (matches && path.length > bestLength) {
      best = item.value
      bestLength = path.length
    }
  }
  return best
})

const bar = ref<HTMLElement | null>(null)
const indicator = useSlidingIndicator(bar, '.active', () => [active.value, items.length])

const tabId = (value: string) => `${id}-tab-${value}`
const panelId = (value: string) => `${id}-panel-${value}`

function select(item: TabItem) {
  if (!item.disabled) model.value = item.value
}

function onKeydown(event: KeyboardEvent) {
  const enabled = items.filter(item => !item.disabled)
  if (!enabled.length) return
  const current = enabled.findIndex(item => item.value === active.value)
  const last = enabled.length - 1
  const next = {
    ArrowRight: current >= last ? 0 : current + 1,
    ArrowLeft: current <= 0 ? last : current - 1,
    Home: 0,
    End: last,
  }[event.key]
  if (next === undefined) return
  event.preventDefault()
  const item = enabled[next]!
  select(item)
  bar.value?.querySelector<HTMLElement>(`#${CSS.escape(tabId(item.value))}`)?.focus()
}
</script>

<template>
  <div>
  <div :class="['ui-tabs', { sliding: indicator }]">
    <nav
      v-if="isLinks"
      :aria-label="label"
    >
      <div
        ref="bar"
        class="bar"
      >
        <template
          v-for="item in items"
          :key="item.value"
        >
          <span
            v-if="item.disabled || item.to === undefined"
            class="tab"
            aria-disabled="true"
          >
            <span
              class="label"
              :data-text="item.label"
            >{{ item.label }}</span>
            <span
              v-if="item.count !== undefined"
              class="count"
            >{{ format.number(item.count) }}</span>
          </span>
          <NuxtLink
            v-else
            :to="item.to"
            :class="['tab', { active: item.value === active }]"
            :aria-current="item.value === active ? 'page' : undefined"
          >
            <span
              class="label"
              :data-text="item.label"
            >{{ item.label }}</span>
            <span
              v-if="item.count !== undefined"
              class="count"
            >{{ format.number(item.count) }}</span>
          </NuxtLink>
        </template>
        <span
          v-if="indicator"
          class="indicator"
          :style="indicator"
          aria-hidden="true"
        />
      </div>
    </nav>

    <template v-else>
      <div
        ref="bar"
        class="bar"
        role="tablist"
        :aria-label="label"
        @keydown="onKeydown"
      >
        <button
          v-for="item in items"
          :id="tabId(item.value)"
          :key="item.value"
          type="button"
          role="tab"
          :class="['tab', { active: item.value === active }]"
          :aria-selected="item.value === active"
          :aria-controls="$slots.default ? panelId(item.value) : undefined"
          :tabindex="item.value === active ? 0 : -1"
          :disabled="item.disabled || undefined"
          @click="select(item)"
        >
          <span
            class="label"
            :data-text="item.label"
          >{{ item.label }}</span>
          <span
            v-if="item.count !== undefined"
            class="count"
          >{{ format.number(item.count) }}</span>
        </button>
        <span
          v-if="indicator"
          class="indicator"
          :style="indicator"
          aria-hidden="true"
        />
      </div>
    </template>
  </div>
  <div
    v-if="!isLinks && $slots.default && active !== undefined"
    :id="panelId(active)"
    role="tabpanel"
    :aria-labelledby="tabId(active)"
    tabindex="0"
    class="panel"
  >
    <slot :value="active" />
  </div>
  </div>
</template>

<style scoped>
/* The 1px baseline sits on the wrapper; the bar scrolls sideways when the tabs don't fit. */
.ui-tabs {
  height: var(--size-tab);
  box-shadow: inset 0 -1px 0 var(--border-default);
}
/* 4px of padding (taken back by the margin) keeps the focus ring inside the scroll area. */
.bar {
  position: relative;
  display: flex;
  gap: var(--space-24);
  margin: calc(-1 * var(--space-4));
  padding: var(--space-4);
  overflow-x: auto;
  scrollbar-width: none;
}
.bar::-webkit-scrollbar { display: none; }

.tab {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-6);
  height: var(--size-tab);
  padding: 0 var(--space-4);
  border: 0;
  background: transparent;
  color: var(--text-secondary);
  font: var(--type-label-lg);
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: color var(--duration-fast) var(--easing-standard);
}
@media (hover: hover) {
  .tab:hover { color: var(--text-primary); }
}
.tab.active { color: var(--text-primary); font: var(--type-label-lg-strong); }
.tab:disabled, .tab[aria-disabled="true"] { color: var(--text-disabled); cursor: not-allowed; }

/* The semibold label is reserved invisibly, so selecting a tab doesn't move its neighbours. */
.label { display: inline-flex; flex-direction: column; }
.label::after {
  content: attr(data-text);
  height: 0;
  overflow: hidden;
  font: var(--type-label-lg-strong);
  visibility: hidden;
  user-select: none;
}

.count {
  padding: 1px var(--space-6);
  border-radius: var(--radius-full);
  background: var(--action-secondary);
  color: var(--text-secondary);
  font: var(--type-mono-label);
  letter-spacing: var(--type-mono-label-tracking);
}
.active .count { background: var(--bg-inverse); color: var(--text-inverse); }
.tab:disabled .count, .tab[aria-disabled="true"] .count { color: var(--text-disabled); }

/* Active: 2px mint indicator plus the semibold label, never color alone. */
.tab.active::after,
.indicator {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  height: 2px;
  background: var(--accent-default);
}
.tab.active::after { right: 0; }
.indicator {
  bottom: var(--space-4);
  transition-duration: var(--duration-base);
  transition-property: transform, width;
  transition-timing-function: var(--easing-standard);
}
.sliding .tab.active::after { content: none; }
@media (prefers-reduced-motion: reduce) {
  .indicator { transition: none; }
}
</style>
