import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { UiCompanySwitcher, UiNavItem, UiRailItem } from '#components'

describe('UiNavItem', () => {
  it('marks the current page, and stays active on the pages below it', async () => {
    const here = await mountSuspended(UiNavItem, { props: { to: '/acme/ticket', icon: ICONS.ticketTypes, label: 'Tickets' }, route: '/acme/ticket' })
    expect(here.attributes('aria-current')).toBe('page')

    const below = await mountSuspended(UiNavItem, { props: { to: '/acme/ticket', icon: ICONS.ticketTypes, label: 'Tickets' }, route: '/acme/ticket/123' })
    expect(below.attributes('aria-current')).toBe('page')

    const other = await mountSuspended(UiNavItem, { props: { to: '/acme/coupon', icon: ICONS.coupons, label: 'Coupons' }, route: '/acme/ticket' })
    expect(other.attributes('aria-current')).toBeUndefined()
    expect(other.attributes('href')).toBe('/acme/coupon')
  })

  it('with `exact`, is active only on its own page', async () => {
    const item = await mountSuspended(UiNavItem, { props: { to: '/acme', icon: ICONS.overview, label: 'Dashboard', exact: true }, route: '/acme/ticket' })
    expect(item.attributes('aria-current')).toBeUndefined()
  })

  it('shows a count when given', async () => {
    const item = await mountSuspended(UiNavItem, { props: { to: '/acme/ticket', icon: ICONS.ticketTypes, label: 'Tickets', count: 1284 }, route: '/' })
    expect(item.get('.count').text()).toBe('1,284')
  })
})

describe('UiRailItem', () => {
  it('uses its label as accessible name and marks the current page', async () => {
    const rail = await mountSuspended(UiRailItem, { props: { to: '/acme/coupon', icon: ICONS.coupons, label: 'Coupons' }, route: '/acme/coupon' })
    const link = rail.get('a')
    expect(link.attributes('aria-label')).toBe('Coupons')
    expect(link.attributes('aria-current')).toBe('page')
    expect(link.text()).toBe('')
  })
})

describe('UiCompanySwitcher', () => {
  it('is a button that toggles `open` and says so', async () => {
    const switcher = await mountSuspended(UiCompanySwitcher, {
      props: { 'company': 'Angkor Events', 'service': 'Ticket', 'open': false, 'onUpdate:open': (value: boolean) => switcher.setProps({ open: value }) },
    })
    expect(switcher.element.tagName).toBe('BUTTON')
    expect(switcher.attributes('aria-haspopup')).toBe('true')
    expect(switcher.attributes('aria-expanded')).toBe('false')
    await switcher.trigger('click')
    expect(switcher.emitted('update:open')?.[0]).toEqual([true])
    expect(switcher.attributes('aria-expanded')).toBe('true')
  })

  it('hides the service line when the company has one service', async () => {
    const switcher = await mountSuspended(UiCompanySwitcher, { props: { company: 'Angkor Events' } })
    expect(switcher.find('.service').exists()).toBe(false)
    expect(switcher.text()).toContain('Angkor Events')
  })
})
