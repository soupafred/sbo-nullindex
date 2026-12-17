import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { UiAlert, UiButton, UiCombobox, UiDateRangeInput, UiDialog, UiDrawer, UiFormField, UiInput, UiMenu, UiPopover } from '#components'
import type { CalendarRange } from '~/types/CalendarRange'

const tick = async (n = 3) => {
  for (let i = 0; i < n; i++) {
    await nextTick()
    await new Promise(r => setTimeout(r, 0))
  }
}
const $ = <T extends Element = HTMLElement>(selector: string) => document.body.querySelector<T>(selector)
const $$ = (selector: string) => [...document.body.querySelectorAll<HTMLElement>(selector)]
const escape = (target: Element = document.activeElement ?? document.body) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))

afterEach(() => {
  document.body.innerHTML = ''
})

describe('UiAlert', () => {
  it('keeps Info as the default, announced politely', async () => {
    const alert = await mountSuspended(UiAlert, { props: { title: 'Coupons Apply At Checkout', text: 'Eligible ticket types get the discount.' } })
    expect(alert.classes()).toContain('info')
    expect(alert.attributes('role')).toBe('status')
    expect(alert.find('.action').exists()).toBe(false)
  })

  it('announces Danger at once and shows its action', async () => {
    const alert = await mountSuspended(UiAlert, {
      props: { kind: 'danger', title: 'Payouts Are Paused', text: 'Update your bank details.' },
      slots: { action: () => 'Update Bank Details' },
    })
    expect(alert.attributes('role')).toBe('alert')
    expect(alert.get('.action').text()).toBe('Update Bank Details')
  })
})

describe('UiMenu', () => {
  const items = [
    { value: 'delete', label: 'Delete Event', danger: true },
    { value: 'edit', label: 'Edit Event' },
    { value: 'archive', label: 'Archive (event is live)', disabled: true },
  ]

  it('puts danger items last, after a divider', async () => {
    await mountSuspended(UiMenu, { props: { items, open: true }, slots: { default: () => h('button', 'More') }, attachTo: document.body })
    await tick()
    const children = [...$('.ui-actions-menu')!.children].map(el => el.classList.contains('ui-menu-separator') ? '—' : el.textContent?.trim())
    expect(children).toEqual(['Edit Event', 'Archive (event is live)', '—', 'Delete Event'])
    expect($('.ui-menu-item.danger')?.textContent?.trim()).toBe('Delete Event')
    expect($('.ui-menu-item[data-disabled]')?.textContent?.trim()).toBe('Archive (event is live)')
  })

  it('emits the chosen value and closes', async () => {
    const menu = await mountSuspended(UiMenu, { props: { items, open: true }, slots: { default: () => h('button', 'More') }, attachTo: document.body })
    await tick()
    $$('.ui-menu-item').find(el => el.textContent?.includes('Edit'))!.click()
    await tick()
    expect(menu.emitted('select')).toEqual([['edit']])
    expect(menu.emitted('update:open')?.at(-1)).toEqual([false])
  })
})

describe('UiCombobox', () => {
  const venues = ['Factory Phnom Penh', 'Koh Pich Hall', 'Sokha Phnom Penh Hotel', 'Kampot Riverside']
    .map(v => ({ value: v, label: v }))

  const mountCombobox = async () => {
    const value = ref<string>()
    const wrapper = await mountSuspended(defineComponent(() => () => h(UiFormField, { label: 'Venue' }, () =>
      h(UiCombobox, { 'options': venues, 'groupLabel': 'Venues', 'modelValue': value.value, 'onUpdate:modelValue': (v?: string) => value.value = v }))), { attachTo: document.body })
    return { wrapper, value }
  }

  it('keeps the field label on its button', async () => {
    const { wrapper } = await mountCombobox()
    expect(wrapper.get('button.ui-control').attributes('id')).toBe(wrapper.get('label').attributes('for'))
  })

  it('filters as you type and picks with Enter', async () => {
    const { wrapper, value } = await mountCombobox()
    await wrapper.get('button.ui-control').trigger('click')
    await tick()
    const search = $<HTMLInputElement>('.ui-combobox-menu input')!
    expect($$('.ui-combobox-menu [role="option"]')).toHaveLength(4)
    search.value = 'PHNOM'
    search.dispatchEvent(new Event('input', { bubbles: true }))
    await tick()
    expect($$('.ui-combobox-menu [role="option"]').map(el => el.textContent?.trim())).toEqual(['Factory Phnom Penh', 'Sokha Phnom Penh Hotel'])
    search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await tick()
    expect(value.value).toBe('Factory Phnom Penh')
    expect($('.ui-combobox-menu')).toBeNull()
  })

  it('says when nothing matches', async () => {
    const { wrapper } = await mountCombobox()
    await wrapper.get('button.ui-control').trigger('click')
    await tick()
    const search = $<HTMLInputElement>('.ui-combobox-menu input')!
    search.value = 'zzz'
    search.dispatchEvent(new Event('input', { bubbles: true }))
    await tick()
    expect($('.ui-combobox-menu .note')?.textContent?.trim()).toBe('No matches.')
  })
})

describe('UiDateRangeInput', () => {
  const mountRange = async (optional: boolean, start: CalendarRange | null) => {
    const value = ref<CalendarRange | null>(start)
    const wrapper = await mountSuspended(defineComponent(() => () => h(UiFormField, { label: 'Event Dates', optional }, () =>
      h(UiDateRangeInput, { 'modelValue': value.value, 'onUpdate:modelValue': (v?: CalendarRange | null) => value.value = v ?? null }))), { attachTo: document.body })
    return { wrapper, value }
  }
  const button = (label: string) => $$('.ui-date-picker button').find(b => b.textContent?.trim() === label)!

  it('shows the range in the company format', async () => {
    const { wrapper } = await mountRange(false, { start: '2026-12-14', end: '2026-12-18' })
    expect(wrapper.get('.trigger').text()).toBe('14–18 Dec 2026')
  })

  it('only sets the range on Apply, once both ends are picked', async () => {
    const { wrapper, value } = await mountRange(false, null)
    await wrapper.get('.trigger').trigger('click')
    await tick()
    expect((button('Apply') as HTMLButtonElement).disabled).toBe(true)
    const days = $$('.ui-date-picker [data-value]:not([data-outside-view])')
    days[2]!.click()
    await tick()
    days[5]!.click()
    await tick()
    expect(value.value).toBeNull()
    expect($('.ui-date-picker .summary')?.textContent).toContain('–')
    button('Apply').click()
    await tick()
    expect(value.value).toEqual({ start: days[2]!.dataset.value, end: days[5]!.dataset.value })
    expect($('.ui-date-picker')).toBeNull()
  })

  it('keeps the old value when closed without Apply', async () => {
    const { wrapper, value } = await mountRange(false, { start: '2026-12-14', end: '2026-12-18' })
    await wrapper.get('.trigger').trigger('click')
    await tick()
    button('Clear').click()
    await tick()
    escape()
    await tick()
    expect(value.value).toEqual({ start: '2026-12-14', end: '2026-12-18' })
  })

  it('can be emptied with Clear then Apply when optional, and with ×', async () => {
    const { wrapper, value } = await mountRange(true, { start: '2026-12-14', end: '2026-12-18' })
    await wrapper.get('.trigger').trigger('click')
    await tick()
    button('Clear').click()
    await tick()
    button('Apply').click()
    await tick()
    expect(value.value).toBeNull()

    value.value = { start: '2026-12-14', end: '2026-12-18' }
    await tick()
    await wrapper.get('button[aria-label="Clear Dates"]').trigger('click')
    expect(value.value).toBeNull()
  })
})

describe('UiPopover', () => {
  it('names itself by its title and closes from an action', async () => {
    const popover = await mountSuspended(UiPopover, {
      props: { title: 'Coupons Are Now Linked', text: 'Coupons appear in Promotions.', open: true },
      slots: {
        default: () => h('button', 'Open'),
        actions: ({ close }: { close: () => void }) => h('button', { class: 'not-now', onClick: close }, 'Not Now'),
      },
      attachTo: document.body,
    })
    await tick()
    const panel = $('.ui-popover')!
    expect($(`#${panel.getAttribute('aria-labelledby')}`)?.textContent?.trim()).toBe('Coupons Are Now Linked')
    $<HTMLButtonElement>('.not-now')!.click()
    await tick()
    expect(popover.emitted('update:open')?.at(-1)).toEqual([false])
  })
})

describe('UiDialog', () => {
  const mountDialog = async (kind: 'form' | 'confirm') => {
    const open = ref(false)
    const actions = ref(0)
    const wrapper = await mountSuspended(defineComponent(() => () => h(UiDialog, {
      'kind': kind,
      'title': kind === 'confirm' ? 'Delete Phnom Penh Jazz Night?' : 'Add Ticket Type',
      'description': kind === 'confirm' ? 'This deletes the event and its ticket types.' : 'Buyers see the name at checkout.',
      'actionLabel': kind === 'confirm' ? 'Delete Event' : 'Add Ticket Type',
      'open': open.value,
      'onUpdate:open': (v: boolean) => open.value = v,
      'onAction': () => actions.value++,
    }, {
      trigger: () => h(UiButton, { class: 'opener' }, () => 'Open'),
      default: () => kind === 'form' ? h(UiFormField, { label: 'Name' }, () => h(UiInput)) : null,
    })), { attachTo: document.body })
    const opener = wrapper.get<HTMLButtonElement>('.opener').element
    opener.focus()
    opener.click()
    await tick(6)
    return { open, actions, opener }
  }

  it('confirm: alertdialog named by its title, focus on Cancel, danger button repeats the verb', async () => {
    const { actions } = await mountDialog('confirm')
    const dialog = $('[role="alertdialog"]')!
    expect($(`#${dialog.getAttribute('aria-labelledby')}`)?.textContent?.trim()).toBe('Delete Phnom Penh Jazz Night?')
    expect($(`#${dialog.getAttribute('aria-describedby')}`)?.textContent?.trim()).toBe('This deletes the event and its ticket types.')
    expect(document.activeElement?.textContent?.trim()).toBe('Cancel')
    const danger = dialog.querySelector<HTMLButtonElement>('.button.danger')!
    expect(danger.textContent?.trim()).toBe('Delete Event')
    danger.click()
    expect(actions.value).toBe(1)
  })

  it('Escape closes without acting and focus returns to the opener', async () => {
    const { open, actions, opener } = await mountDialog('confirm')
    escape()
    await tick(6)
    expect(open.value).toBe(false)
    expect(actions.value).toBe(0)
    expect(document.activeElement).toBe(opener)
  })

  it('form: focus starts on the first field and Enter submits', async () => {
    const { actions } = await mountDialog('form')
    const input = $<HTMLInputElement>('[role="dialog"] .sheet-body input')!
    expect(document.activeElement).toBe(input)
    $('[role="dialog"] form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    expect(actions.value).toBe(1)
  })

  it('Cancel closes', async () => {
    const { open } = await mountDialog('form')
    $$('[role="dialog"] button').find(b => b.textContent?.trim() === 'Cancel')!.click()
    await tick(6)
    expect(open.value).toBe(false)
  })
})

describe('UiDrawer', () => {
  it('opens on the first field, saves through its form and closes with ×', async () => {
    const open = ref(true)
    const saves = ref(0)
    await mountSuspended(defineComponent(() => () => h(UiDrawer, {
      'title': 'Edit Coupon',
      'actionLabel': 'Save Changes',
      'open': open.value,
      'onUpdate:open': (v: boolean) => open.value = v,
      'onAction': () => saves.value++,
    }, () => h(UiFormField, { label: 'Code' }, () => h(UiInput)))), { attachTo: document.body })
    await tick(6)
    const drawer = $('.ui-drawer')!
    expect(drawer.getAttribute('role')).toBe('dialog')
    expect(document.activeElement).toBe(drawer.querySelector('input'))
    drawer.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    expect(saves.value).toBe(1)
    drawer.querySelector<HTMLButtonElement>('button[aria-label="Close"]')!.click()
    await tick(6)
    expect(open.value).toBe(false)
  })
})
