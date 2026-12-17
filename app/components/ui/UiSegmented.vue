<script setup lang="ts" generic="T extends string">
/*
 * Segmented control (design system › Navigation). Quick filters over one list (All, Live,
 * On Sale, Draft, Past) or one short choice (language, time range). 2 to 5 options, each
 * with an optional count. For views of a record use Tabs; for many options use a Select.
 * - It is one radio group: Tab enters it, arrow keys, Home and End move and select.
 * - A list filter belongs in the URL: bind v-model to a value read from and written to the
 *   route query.
 */
export interface SegmentedOption<V extends string = string> {
  value: V
  label: string
  /** For a label in another language, e.g. a language's own name. */
  lang?: string
  /** Shown after the label in DM Mono, formatted with Latin digits. */
  count?: number
  disabled?: boolean
}

const { options } = defineProps<{
  /** Accessible name of the group. */
  label: string
  options: SegmentedOption<T>[]
}>()
const model = defineModel<T>({ required: true })

const format = useFormat()
const group = ref<HTMLElement | null>(null)
const indicator = useSlidingIndicator(group, '[aria-checked="true"]', () => [model.value, options.length])

// The selected option is the one Tab stops on; without one, the first enabled option.
const focusable = computed(() =>
  options.some(o => o.value === model.value && !o.disabled)
    ? model.value
    : options.find(o => !o.disabled)?.value,
)

function onKeydown(event: KeyboardEvent) {
  const enabled = options.filter(o => !o.disabled)
  if (!enabled.length) return
  const current = enabled.findIndex(o => o.value === model.value)
  const last = enabled.length - 1
  const forward = current >= last ? 0 : current + 1
  const back = current <= 0 ? last : current - 1
  const next = {
    ArrowRight: forward,
    ArrowDown: forward,
    ArrowLeft: back,
    ArrowUp: back,
    Home: 0,
    End: last,
  }[event.key]
  if (next === undefined) return
  event.preventDefault()
  model.value = enabled[next]!.value
  nextTick(() => group.value?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus())
}
</script>

<template>
  <div
    ref="group"
    :class="['segmented', { sliding: indicator }]"
    role="radiogroup"
    :aria-label="label"
    @keydown="onKeydown"
  >
    <span
      v-if="indicator"
      class="indicator"
      :style="indicator"
      aria-hidden="true"
    />
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      role="radio"
      class="item"
      :aria-checked="model === o.value"
      :tabindex="o.value === focusable ? 0 : -1"
      :disabled="o.disabled || undefined"
      @click="model = o.value"
    >
      <span
        class="label"
        :lang="o.lang"
        :data-text="o.label"
      >{{ o.label }}</span>
      <span
        v-if="o.count !== undefined"
        class="count"
      >{{ format.number(o.count) }}</span>
    </button>
  </div>
</template>

<style scoped>
.segmented {
  position: relative;
  display: inline-flex;
  width: fit-content;
  align-items: center;
  gap: var(--space-2);
  height: var(--size-control-md);
  padding: 0 var(--space-4);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  background: var(--bg-surface);
}

/* Every option has a border (transparent until selected), so selecting one moves nothing. */
.item {
  position: relative;
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: var(--space-6);
  height: 28px;
  padding: 0 var(--space-12);
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-secondary);
  font: var(--type-label-md);
  white-space: nowrap;
  cursor: pointer;
  transition: background-color var(--duration-fast) var(--easing-standard);
}
@media (hover: hover) {
  .item:not([aria-checked="true"], :disabled):hover { background: var(--action-secondary); color: var(--text-primary); }
}
.item:disabled { color: var(--text-disabled); cursor: not-allowed; }

/* Selected: raised fill, border, small shadow and a semibold label. */
.item[aria-checked="true"],
.indicator {
  border-color: var(--border-default);
  background: var(--bg-raised);
  box-shadow: var(--elevation-sm);
}
.item[aria-checked="true"] { color: var(--text-primary); font: var(--type-label-md-strong); }
.sliding .item[aria-checked="true"] { border-color: transparent; background: transparent; box-shadow: none; }

.indicator {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  height: 28px;
  margin: auto 0;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-sm);
  transition-duration: var(--duration-base);
  transition-property: transform, width;
  transition-timing-function: var(--easing-standard);
}
@media (prefers-reduced-motion: reduce) {
  .indicator { transition: none; }
}

/* The semibold label is reserved invisibly, so selecting an option doesn't change its width. */
.label { display: inline-flex; flex-direction: column; }
.label::after {
  content: attr(data-text);
  height: 0;
  overflow: hidden;
  font: var(--type-label-md-strong);
  visibility: hidden;
  user-select: none;
}

.count {
  color: var(--text-secondary);
  font: var(--type-mono-label);
  letter-spacing: var(--type-mono-label-tracking);
}
.item:disabled .count { color: var(--text-disabled); }
</style>
