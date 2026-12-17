import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { UiEmptyState, UiOfflineBar, UiPageBanner, UiSkeleton, UiToast, UiToastRegion } from '#components'
import { useToast } from '~/composables/useToast'

describe('UiSkeleton', () => {
  it('is hidden from assistive tech', async () => {
    const skeleton = await mountSuspended(UiSkeleton, { props: { shape: 'circle' } })
    expect(skeleton.attributes('aria-hidden')).toBe('true')
    expect(skeleton.classes()).toContain('circle')
  })
})

describe('UiEmptyState', () => {
  it('shows a heading, one line and the actions slot', async () => {
    const empty = await mountSuspended(UiEmptyState, {
      props: { kind: 'no-results', title: 'No Orders Match These Filters', text: 'Clear filters to see every order.', headingLevel: 3 },
      slots: { default: () => 'Clear Filters' },
    })
    expect(empty.get('h3').text()).toBe('No Orders Match These Filters')
    expect(empty.get('.actions').text()).toBe('Clear Filters')
  })

  it('has no actions area without a slot', async () => {
    const empty = await mountSuspended(UiEmptyState, { props: { kind: 'all-clear', title: 'You’re All Caught Up', text: 'No refund requests are waiting.' } })
    expect(empty.find('.actions').exists()).toBe(false)
  })
})

describe('UiPageBanner', () => {
  it('announces danger as an alert, the rest as status', async () => {
    const danger = await mountSuspended(UiPageBanner, { props: { kind: 'danger', title: 'We Couldn’t Load Events', text: 'Try again.' } })
    expect(danger.attributes('role')).toBe('alert')
    const info = await mountSuspended(UiPageBanner, { props: { kind: 'info', title: 'Maintenance', text: 'Check-in keeps working.' } })
    expect(info.attributes('role')).toBe('status')
  })
})

describe('UiOfflineBar', () => {
  it('counts the changes waiting to sync, with Latin digits', async () => {
    const bar = await mountSuspended(UiOfflineBar, { props: { state: 'syncing', pending: 1284 } })
    expect(bar.text()).toBe('Back online. Syncing 1,284 changes…')
    await bar.setProps({ pending: 1 })
    expect(bar.text()).toBe('Back online. Syncing 1 change…')
  })

  it('is assertive only while offline', async () => {
    const bar = await mountSuspended(UiOfflineBar, { props: { state: 'offline' } })
    expect(bar.attributes('aria-live')).toBe('assertive')
    await bar.setProps({ state: 'synced' })
    expect(bar.attributes('aria-live')).toBe('polite')
  })
})

describe('UiToast', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('closes after 6 s, paused while hovered', async () => {
    const toast = await mountSuspended(UiToast, { props: { kind: 'success', message: 'Event archived.' } })
    await toast.trigger('mouseenter')
    vi.advanceTimersByTime(10_000)
    expect(toast.emitted('close')).toBeUndefined()
    await toast.trigger('mouseleave')
    vi.advanceTimersByTime(5_999)
    expect(toast.emitted('close')).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(toast.emitted('close')).toHaveLength(1)
  })

  it('keeps errors until closed', async () => {
    const toast = await mountSuspended(UiToast, { props: { kind: 'error', message: 'Couldn’t email tickets.', actionLabel: 'Try Again' } })
    vi.advanceTimersByTime(60_000)
    expect(toast.emitted('close')).toBeUndefined()
    await toast.get('button[aria-label="Close"]').trigger('click')
    expect(toast.emitted('close')).toHaveLength(1)
  })
})

describe('useToast with UiToastRegion', () => {
  afterEach(() => {
    const { toasts, dismiss } = useToast()
    for (const toast of [...toasts.value]) dismiss(toast.id)
  })

  it('keeps the newest 3', async () => {
    const region = await mountSuspended(UiToastRegion)
    const { show } = useToast()
    for (const n of [1, 2, 3, 4]) show({ message: `Toast ${n}.` })
    await nextTick()
    expect(region.findAll('li').map(li => li.find('p').text())).toEqual(['Toast 2.', 'Toast 3.', 'Toast 4.'])
  })

  it('runs the action, then closes the toast', async () => {
    const region = await mountSuspended(UiToastRegion)
    const onClick = vi.fn()
    useToast().show({ message: 'Event archived.', action: { label: 'Undo', onClick } })
    await nextTick()
    await region.get('.action').trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
    expect(useToast().toasts.value).toHaveLength(0)
  })
})
