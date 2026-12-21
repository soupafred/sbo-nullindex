import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { UiFilterBar, UiProgressBar, UiResultCount, UiTable } from '#components'
import type { TableColumn } from '~/types/Table'

interface Order { id: string, name: string, email: string, amount: number }
const ORDERS: Order[] = [
  { id: 'ORD-1', name: 'Sokha Chan', email: 'sokha@example.com', amount: 1240 },
  { id: 'ORD-2', name: 'Dara Pich', email: 'dara@example.com', amount: 85 },
]
const COLUMNS: TableColumn<Order>[] = [
  { key: 'name', label: 'Customer', kind: 'two-line', detail: r => r.email, sortable: true },
  { key: 'id', label: 'Order ID', kind: 'mono' },
  { key: 'amount', label: 'Amount', kind: 'numeric', value: r => `$${r.amount}` },
]
const base = { columns: COLUMNS, rowKey: (r: Order) => r.id, rowLabel: (r: Order) => r.id, caption: 'Orders' }

describe('UiProgressBar', () => {
  it('reports known progress', async () => {
    const bar = await mountSuspended(UiProgressBar, { props: { value: 412, max: 500, label: 'Capacity' } })
    expect(bar.attributes('aria-valuenow')).toBe('412')
    expect(bar.attributes('aria-valuemax')).toBe('500')
    expect(bar.find('.fill').attributes('style')).toContain('82.4%')
  })

  it('sweeps without a value, and never claims one', async () => {
    const bar = await mountSuspended(UiProgressBar, { props: { label: 'Refreshing' } })
    expect(bar.attributes('aria-valuenow')).toBeUndefined()
    expect(bar.classes()).toContain('indeterminate')
  })
})

describe('UiTable', () => {
  it('renders real table markup with a caption, kinds and two-line cells', async () => {
    const table = await mountSuspended(UiTable, { props: { ...base, rows: ORDERS } })
    expect(table.find('caption').text()).toBe('Orders')
    expect(table.findAll('th[scope="col"]')).toHaveLength(3)
    const first = table.findAll('tbody tr')[0]!.findAll('td')
    expect(first[0]!.classes()).toEqual(expect.arrayContaining(['two-line', 'fill']))
    expect(first[0]!.text()).toBe('Sokha Chansokha@example.com')
    expect(first[1]!.classes()).toContain('mono')
    expect(first[2]!.text()).toBe('$1240')
  })

  it('sorts through the header and announces the state', async () => {
    const table = await mountSuspended(UiTable, { props: { ...base, rows: ORDERS, sort: null } })
    const th = table.findAll('th')[0]!
    expect(th.attributes('aria-sort')).toBe('none')
    await th.find('button').trigger('click')
    expect(table.emitted('update:sort')![0]).toEqual([{ key: 'name', direction: 'ascending' }])
    await table.setProps({ sort: { key: 'name', direction: 'ascending' } })
    expect(th.attributes('aria-sort')).toBe('ascending')
    await th.find('button').trigger('click')
    expect(table.emitted('update:sort')![1]).toEqual([{ key: 'name', direction: 'descending' }])
    expect(table.findAll('th')[1]!.attributes('aria-sort')).toBeUndefined()
  })

  it('selects rows and marks the header box as partly selected', async () => {
    const table = await mountSuspended(UiTable, { props: { ...base, rows: ORDERS, selectable: true, selected: ['ORD-2'] } })
    const boxes = table.findAll('input[type="checkbox"]')
    expect(boxes[0]!.attributes('aria-label')).toBe('Select All On This Page')
    expect((boxes[0]!.element as HTMLInputElement).indeterminate).toBe(true)
    expect(boxes[1]!.attributes('aria-label')).toBe('Select ORD-1')
    expect(table.findAll('tbody tr')[1]!.classes()).toContain('selected')

    await boxes[1]!.setValue(true)
    expect(table.emitted('update:selected')![0]).toEqual([['ORD-2', 'ORD-1']])
  })

  it('header box selects the page, then clears it', async () => {
    const table = await mountSuspended(UiTable, { props: { ...base, rows: ORDERS, selectable: true, selected: ['ORD-9'] } })
    const header = table.find('thead input[type="checkbox"]')
    await header.setValue(true)
    expect(table.emitted('update:selected')![0]).toEqual([['ORD-9', 'ORD-1', 'ORD-2']])

    await table.setProps({ selected: ['ORD-9', 'ORD-1', 'ORD-2'] })
    expect((header.element as HTMLInputElement).indeterminate).toBe(false)
    await header.setValue(false)
    // Rows on other pages stay selected.
    expect(table.emitted('update:selected')![1]).toEqual([['ORD-9']])
  })

  it('shows skeleton rows on first load and a progress bar on refresh', async () => {
    const table = await mountSuspended(UiTable, { props: { ...base, rows: [], loading: true, skeletonRows: 3 } })
    expect(table.findAll('tbody tr')).toHaveLength(3)
    expect(table.find('table').attributes('aria-busy')).toBe('true')
    expect(table.find('[role="progressbar"]').exists()).toBe(false)

    await table.setProps({ rows: ORDERS })
    expect(table.find('[role="progressbar"]').exists()).toBe(true)
    expect(table.findAll('tbody tr')).toHaveLength(2)
  })

  it('shows the empty slot instead of an empty table', async () => {
    const table = await mountSuspended(UiTable, {
      props: { ...base, rows: [] },
      slots: { empty: () => 'No Orders Match These Filters', footer: () => 'Pager' },
    })
    expect(table.find('table').exists()).toBe(false)
    expect(table.text()).toBe('No Orders Match These Filters')
  })

  it('offers to select every matching row once the page is selected', async () => {
    const noun = (n: number) => (n === 1 ? 'order' : 'orders')
    const props = { ...base, rows: ORDERS, selectable: true, total: 1284, noun, selected: ['ORD-1'] }
    const table = await mountSuspended(UiTable, { props })
    expect(table.find('tr.offer').exists()).toBe(false)

    await table.setProps({ selected: ['ORD-1', 'ORD-2'] })
    const offer = table.find('tr.offer')
    expect(offer.text()).toBe('All 2 orders on this page are selected. Select all 1,284 orders')
    await offer.find('button').trigger('click')
    expect(table.emitted('update:allSelected')![0]).toEqual([true])

    await table.setProps({ allSelected: true })
    expect(table.find('tr.offer').text()).toBe('All 1,284 orders are selected. Clear selection')
    // Unchecking a row goes back to page selection.
    await table.findAll('tbody input[type="checkbox"]')[0]!.setValue(false)
    expect(table.emitted('update:allSelected')!.at(-1)).toEqual([false])
    expect(table.emitted('update:selected')!.at(-1)).toEqual([['ORD-2']])
  })

  it('opens a clickable row, but not from its own controls', async () => {
    const table = await mountSuspended(UiTable, {
      props: { ...base, rows: ORDERS, selectable: true, rowTo: (r: Order) => `/acme/order/${r.id}` },
    })
    const row = table.findAll('tbody tr')[0]!
    expect(row.attributes('tabindex')).toBe('0')
    const router = useRouter()
    const push = vi.spyOn(router, 'push')
    await row.find('input').trigger('click')
    expect(push).not.toHaveBeenCalled()
    await row.findAll('td')[1]!.trigger('click')
    expect(push).toHaveBeenCalledWith('/acme/order/ORD-1')
    await row.trigger('keydown', { key: 'Enter' })
    expect(push).toHaveBeenCalledTimes(2)
  })
})

describe('UiResultCount', () => {
  const noun = (n: number) => (n === 1 ? 'order' : 'orders')
  it('shows the match count in bold, or only the total', async () => {
    const filtered = await mountSuspended(UiResultCount, { props: { matched: 24, total: 1284, noun } })
    expect(filtered.text()).toBe('24 of 1,284 orders')
    expect(filtered.find('strong').text()).toBe('24')
    const all = await mountSuspended(UiResultCount, { props: { total: 1284, noun } })
    expect(all.text()).toBe('1,284 orders')
    expect(all.find('strong').exists()).toBe(false)
  })
})

describe('UiFilterBar', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('searches after a 300 ms pause in typing', async () => {
    const bar = await mountSuspended(UiFilterBar, { props: { searchLabel: 'Search Orders', search: '' } })
    const input = bar.find('input')
    expect(input.attributes('aria-label')).toBe('Search Orders')
    await input.setValue('ja')
    vi.advanceTimersByTime(200)
    await input.setValue('jazz')
    vi.advanceTimersByTime(299)
    expect(bar.emitted('update:search')).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(bar.emitted('update:search')).toEqual([['jazz']])
  })

  it('shows applied filters as chips with Clear All', async () => {
    const bar = await mountSuspended(UiFilterBar, {
      props: { searchLabel: 'Search Orders', filters: [{ key: 'status', label: 'Status: Paid' }] },
    })
    const remove = bar.find('button[aria-label="Remove Status: Paid"]')
    await remove.trigger('click')
    expect(bar.emitted('remove')).toEqual([['status']])
    const clear = bar.findAll('button').find(b => b.text() === 'Clear All')!
    await clear.trigger('click')
    expect(bar.emitted('clear')).toHaveLength(1)

    await bar.setProps({ filters: [] })
    expect(bar.text()).not.toContain('Clear All')
  })
})
