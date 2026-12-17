import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { UiBreadcrumbs, UiPageHeader, UiPagination, UiSegmented, UiTabs } from '#components'
import { pageItems } from '~/utils/pagination'

const tabs = [
  { value: 'overview', label: 'Overview' },
  { value: 'types', label: 'Ticket Types', count: 4 },
  { value: 'orders', label: 'Orders', count: 1284 },
  { value: 'settings', label: 'Settings', disabled: true },
]

describe('UiTabs', () => {
  it('is a tab list with a linked panel, counts in Latin digits', async () => {
    const wrapper = await mountSuspended(UiTabs, {
      props: { items: tabs, label: 'Event', modelValue: 'orders' },
      slots: { default: ({ value }: { value: string }) => `Panel ${value}` },
    })
    expect(wrapper.get('[role="tablist"]').attributes('aria-label')).toBe('Event')
    const all = wrapper.findAll('[role="tab"]')
    expect(all).toHaveLength(4)
    const orders = all[2]!
    expect(orders.attributes('aria-selected')).toBe('true')
    expect(orders.attributes('tabindex')).toBe('0')
    expect(all[0]!.attributes('tabindex')).toBe('-1')
    expect(orders.get('.count').text()).toBe('1,284')
    expect(all[3]!.attributes('disabled')).toBeDefined()
    const panel = wrapper.get('[role="tabpanel"]')
    expect(panel.text()).toBe('Panel orders')
    expect(panel.attributes('aria-labelledby')).toBe(orders.attributes('id'))
    expect(orders.attributes('aria-controls')).toBe(panel.attributes('id'))
  })

  it('moves with arrow keys, Home and End, skipping disabled tabs', async () => {
    const wrapper = await mountSuspended(UiTabs, {
      props: { 'items': tabs, 'label': 'Event', 'modelValue': 'overview', 'onUpdate:modelValue': (v?: string) => wrapper.setProps({ modelValue: v }) },
    })
    const list = wrapper.get('[role="tablist"]')
    await list.trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.props('modelValue')).toBe('orders') // wraps, Settings is disabled
    await list.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.props('modelValue')).toBe('overview')
    await list.trigger('keydown', { key: 'End' })
    expect(wrapper.props('modelValue')).toBe('orders')
    await list.trigger('keydown', { key: 'Home' })
    expect(wrapper.props('modelValue')).toBe('overview')
  })

  it('renders links with aria-current on the longest matching route', async () => {
    const wrapper = await mountSuspended(UiTabs, {
      props: {
        label: 'Event',
        items: [
          { value: 'overview', label: 'Overview', to: '/' },
          { value: 'orders', label: 'Orders', to: '/orders' },
        ],
      },
      route: '/orders/42',
    })
    expect(wrapper.find('[role="tablist"]').exists()).toBe(false)
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Event')
    const links = wrapper.findAll('a')
    expect(links[1]!.attributes('aria-current')).toBe('page')
    expect(links[0]!.attributes('aria-current')).toBeUndefined()
  })
})

describe('UiSegmented', () => {
  const options = [
    { value: 'all', label: 'All', count: 6 },
    { value: 'live', label: 'Live', count: 1 },
    { value: 'draft', label: 'Draft', disabled: true },
    { value: 'past', label: 'Past', count: 2 },
  ]

  it('is a radio group with one tab stop', async () => {
    const wrapper = await mountSuspended(UiSegmented, { props: { label: 'Status', options, modelValue: 'live' } })
    expect(wrapper.get('[role="radiogroup"]').attributes('aria-label')).toBe('Status')
    const radios = wrapper.findAll('[role="radio"]')
    expect(radios.map(r => r.attributes('aria-checked'))).toEqual(['false', 'true', 'false', 'false'])
    expect(radios.map(r => r.attributes('tabindex'))).toEqual(['-1', '0', '-1', '-1'])
    expect(radios[0]!.get('.count').text()).toBe('6')
  })

  it('selects with arrow keys and clicks, skipping disabled options', async () => {
    const wrapper = await mountSuspended(UiSegmented, {
      props: { 'label': 'Status', options, 'modelValue': 'live', 'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v }) },
    })
    const group = wrapper.get('[role="radiogroup"]')
    await group.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.props('modelValue')).toBe('past')
    await group.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.props('modelValue')).toBe('all')
    await group.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.props('modelValue')).toBe('past')
    await wrapper.findAll('[role="radio"]')[1]!.trigger('click')
    expect(wrapper.props('modelValue')).toBe('live')
  })
})

describe('UiBreadcrumbs', () => {
  it('links the trail and marks the last item as the current page', async () => {
    const wrapper = await mountSuspended(UiBreadcrumbs, {
      props: { items: [{ label: 'Ticket', to: '/acme/ticket' }, { label: 'Events', to: '/acme/ticket/events' }, { label: 'Phnom Penh Jazz Night', to: '/ignored' }] },
    })
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Breadcrumbs')
    const links = wrapper.findAll('a')
    expect(links.map(a => a.attributes('href'))).toEqual(['/acme/ticket', '/acme/ticket/events'])
    const current = wrapper.get('[aria-current="page"]')
    expect(current.element.tagName).toBe('SPAN')
    expect(current.text()).toBe('Phnom Penh Jazz Night')
    expect(wrapper.findAll('.separator')).toHaveLength(2)
  })

  it('adds a named back button', async () => {
    const wrapper = await mountSuspended(UiBreadcrumbs, {
      props: { back: '/acme/ticket/events', items: [{ label: 'Events', to: '/acme/ticket/events' }, { label: 'Create Event' }] },
    })
    const back = wrapper.get('a[aria-label="Back"]')
    expect(back.attributes('href')).toBe('/acme/ticket/events')
  })
})

describe('pageItems', () => {
  it('shows first, last and neighbours of the current page', () => {
    expect(pageItems(2, 65)).toEqual([1, 2, 3, 'gap', 65])
    expect(pageItems(1, 65)).toEqual([1, 2, 'gap', 65])
    expect(pageItems(10, 65)).toEqual([1, 'gap', 9, 10, 11, 'gap', 65])
    expect(pageItems(65, 65)).toEqual([1, 'gap', 64, 65])
  })

  it('fills a one-page gap instead of an ellipsis', () => {
    expect(pageItems(4, 10)).toEqual([1, 2, 3, 4, 5, 'gap', 10])
    expect(pageItems(1, 1)).toEqual([1])
    expect(pageItems(1, 3)).toEqual([1, 2, 3])
    expect(pageItems(1, 0)).toEqual([])
  })
})

describe('UiPagination', () => {
  it('shows the range in Latin digits and disables Previous on the first page', async () => {
    const wrapper = await mountSuspended(UiPagination, { props: { total: 1284, pageSize: 20, page: 1 } })
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Pagination')
    expect(wrapper.get('.range').text()).toBe('Showing 1–20 of 1,284')
    const [previous, next] = wrapper.findAll('button')
    expect(previous!.attributes('disabled')).toBeDefined()
    expect(next!.attributes('disabled')).toBeUndefined()
    await next!.trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[2]])
  })

  it('clamps the page and ends the range at the total on the last page', async () => {
    const wrapper = await mountSuspended(UiPagination, { props: { total: 45, pageSize: 20, page: 9 } })
    expect(wrapper.get('.range').text()).toBe('Showing 41–45 of 45')
    const [previous, next] = wrapper.findAll('button')
    expect(previous!.attributes('disabled')).toBeUndefined()
    expect(next!.attributes('disabled')).toBeDefined()
  })

  it('numbered: marks the current page, names each page and skips with a gap', async () => {
    const wrapper = await mountSuspended(UiPagination, { props: { total: 1284, pageSize: 20, page: 2, kind: 'numbered' } })
    expect(wrapper.get('.range').text()).toBe('Showing 21–40 of 1,284')
    const pages = wrapper.findAll('button.page')
    expect(pages.map(p => p.text())).toEqual(['1', '2', '3', '65'])
    expect(wrapper.get('[aria-current="page"]').text()).toBe('2')
    expect(pages[3]!.attributes('aria-label')).toBe('Page 65')
    expect(wrapper.get('.gap').attributes('aria-hidden')).toBe('true')
    await pages[3]!.trigger('click')
    await wrapper.get('button[aria-label="Previous Page"]').trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[65], [64]])
  })

  it('keeps only the range text when everything fits on one page', async () => {
    for (const kind of ['simple', 'numbered'] as const) {
      const wrapper = await mountSuspended(UiPagination, { props: { total: 6, pageSize: 20, kind } })
      expect(wrapper.get('.range').text()).toBe('Showing 1–6 of 6')
      expect(wrapper.find('button').exists()).toBe(false)
    }
  })

  it('shows nothing without results', async () => {
    const wrapper = await mountSuspended(UiPagination, { props: { total: 0, pageSize: 20 } })
    expect(wrapper.find('nav').exists()).toBe(false)
  })
})

describe('UiPageHeader', () => {
  it('has the title as the page heading, a count and actions', async () => {
    const wrapper = await mountSuspended(UiPageHeader, {
      props: { title: 'Events', count: 1284, description: '6 events · 1 live now' },
      slots: { actions: () => h('button', 'Create Event') },
    })
    expect(wrapper.get('h1').text()).toBe('Events')
    expect(wrapper.get('.count').text()).toBe('1,284')
    expect(wrapper.get('.description').text()).toBe('6 events · 1 live now')
    expect(wrapper.get('.actions').text()).toBe('Create Event')
  })

  it('detail: no count, shows the badge slot', async () => {
    const wrapper = await mountSuspended(UiPageHeader, {
      props: { kind: 'detail', title: 'ORD-20491', count: 3 },
      slots: { badge: () => h('span', { class: 'badge' }, 'Paid') },
    })
    expect(wrapper.classes()).toContain('detail')
    expect(wrapper.find('.count').exists()).toBe(false)
    expect(wrapper.get('.badge').text()).toBe('Paid')
    expect(wrapper.find('.actions').exists()).toBe(false)
  })
})
