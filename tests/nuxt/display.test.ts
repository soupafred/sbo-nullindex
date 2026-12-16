import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { UiDivider, UiFilterChip, UiTag } from '#components'

describe('UiTag', () => {
  it('is plain text, or a link with `to`', async () => {
    const tag = await mountSuspended(UiTag, { slots: { default: () => 'VIP' } })
    expect(tag.element.tagName).toBe('SPAN')
    const link = await mountSuspended(UiTag, { props: { to: '/acme' }, slots: { default: () => 'VIP' } })
    expect(link.attributes('href')).toBe('/acme')
  })
})

describe('UiFilterChip', () => {
  it('removes the filter through a named button', async () => {
    const chip = await mountSuspended(UiFilterChip, { props: { removeLabel: 'Remove Status: Paid' }, slots: { default: () => 'Status: Paid' } })
    const button = chip.get('button')
    expect(button.attributes('aria-label')).toBe('Remove Status: Paid')
    await button.trigger('click')
    expect(chip.emitted('remove')).toHaveLength(1)
  })
})

describe('UiDivider', () => {
  it('tells assistive tech its direction', async () => {
    const divider = await mountSuspended(UiDivider, { props: { orientation: 'vertical' } })
    expect(divider.attributes('aria-orientation')).toBe('vertical')
  })
})
