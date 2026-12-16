import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it, vi } from 'vitest'
import { UiButton, UiIconButton } from '#components'

describe('UiButton', () => {
  it('is a plain button by default, so it never submits a form by accident', async () => {
    const onClick = vi.fn()
    const button = await mountSuspended(UiButton, { attrs: { onClick }, slots: { default: () => 'Create Event' } })
    expect(button.element.tagName).toBe('BUTTON')
    expect(button.attributes('type')).toBe('button')
    await button.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('blocks clicks while loading, but keeps its label and stays focusable', async () => {
    const onClick = vi.fn()
    const button = await mountSuspended(UiButton, { props: { loading: true }, attrs: { onClick }, slots: { default: () => 'Publish Event' } })
    button.element.click()
    expect(onClick).not.toHaveBeenCalled()
    expect(button.text()).toBe('Publish Event')
    expect(button.attributes()).toMatchObject({ 'aria-busy': 'true', 'aria-disabled': 'true' })
    expect(button.attributes('disabled')).toBeUndefined()
  })

  it('renders a link with `to`, and a disabled button when that link is disabled', async () => {
    const link = await mountSuspended(UiButton, { props: { to: '/acme' }, slots: { default: () => 'Open' } })
    expect(link.element.tagName).toBe('A')
    expect(link.attributes('href')).toBe('/acme')
    expect(link.attributes('type')).toBeUndefined()

    const off = await mountSuspended(UiButton, { props: { to: '/acme', disabled: true }, slots: { default: () => 'Open' } })
    expect(off.element.tagName).toBe('BUTTON')
    expect(off.attributes('disabled')).toBeDefined()
  })
})

describe('UiIconButton', () => {
  it('uses its label as accessible name, and passes the rest on', async () => {
    const button = await mountSuspended(UiIconButton, { props: { icon: ICONS.search, label: 'Search' }, attrs: { disabled: true } })
    expect(button.get('button').attributes('aria-label')).toBe('Search')
    expect(button.get('button').attributes('disabled')).toBeDefined()
  })
})
