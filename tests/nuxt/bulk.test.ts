import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { UiBulkActionBar } from '#components'

describe('UiBulkActionBar', () => {
  it('shows the count with Latin digits, Clear first and the actions after it', async () => {
    const bar = await mountSuspended(UiBulkActionBar, {
      props: { count: 1284 },
      slots: { default: () => [h('button', 'Export'), h('button', 'Delete')] },
    })
    expect(bar.find('.count').text()).toBe('1,284 selected')
    expect(bar.find('[role="group"]').attributes('aria-label')).toBe('Bulk Actions')
    expect(bar.findAll('.items button').map(b => b.text())).toEqual(['Clear', 'Export', 'Delete'])
  })

  it('hides when nothing is selected but keeps the live region', async () => {
    const bar = await mountSuspended(UiBulkActionBar, { props: { count: 0 } })
    expect(bar.find('.bar').exists()).toBe(false)
    const live = bar.find('[aria-live="polite"]')
    expect(live.text()).toBe('')
    await bar.setProps({ count: 2 })
    expect(live.text()).toBe('2 selected')
  })

  it('asks the page to clear the selection', async () => {
    const bar = await mountSuspended(UiBulkActionBar, { props: { count: 2 } })
    await bar.find('.items button').trigger('click')
    expect(bar.emitted('clear')).toHaveLength(1)
  })

  it('draws its buttons in the dark mode on light pages', async () => {
    const bar = await mountSuspended(UiBulkActionBar, { props: { count: 2 } })
    expect(bar.find('.items').attributes('data-theme')).toBe('dark')
  })
})
