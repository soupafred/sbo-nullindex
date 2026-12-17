import type { CSSProperties, Ref, WatchSource } from 'vue'

/**
 * Sliding indicator for Tabs and the Segmented control (design system › Motion: the
 * indicator slides, base duration, standard easing).
 *
 * The server and the first paint draw the indicator on the selected item itself. Once
 * mounted, this measures the item matching `selector` inside `container` and returns the
 * position for one shared indicator element, which then slides between items. `null` means
 * "not measured yet": keep the per-item indicator. Re-measures when `source` changes and
 * when any item resizes (web fonts, language switch).
 */
export function useSlidingIndicator(container: Ref<HTMLElement | null>, selector: string, source: WatchSource) {
  const style = ref<CSSProperties | null>(null)
  let observer: ResizeObserver | undefined

  function measure() {
    const el = container.value?.querySelector<HTMLElement>(selector)
    style.value = el
      ? { width: `${el.offsetWidth}px`, transform: `translateX(${el.offsetLeft}px)` }
      : { width: '0px', opacity: 0 }
  }

  function observe() {
    if (!observer || !container.value) return
    observer.disconnect()
    observer.observe(container.value)
    for (const child of container.value.children) observer.observe(child)
  }

  onMounted(() => {
    measure()
    if (typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver(measure)
    observe()
  })
  watch(source, () => nextTick(() => {
    measure()
    observe()
  }))
  onBeforeUnmount(() => observer?.disconnect())

  return style
}
