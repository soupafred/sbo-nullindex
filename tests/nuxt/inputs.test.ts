import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { UiCheckbox, UiDateInput, UiFormField, UiInput, UiNumberInput, UiRadioGroup } from '#components'

describe('UiFormField', () => {
  it('links its label and helper to the control', async () => {
    const field = await mountSuspended(UiFormField, { props: { label: 'Event Name', helper: 'Shown on tickets.' }, slots: { default: () => h(UiInput) } })
    const input = field.get('input')
    expect(field.get('label').attributes('for')).toBe(input.attributes('id'))
    expect(field.get(`#${input.attributes('aria-describedby')}`).text()).toBe('Shown on tickets.')
    expect(input.attributes('aria-invalid')).toBeUndefined()
  })

  it('replaces the helper with the error and marks the control', async () => {
    const field = await mountSuspended(UiFormField, { props: { label: 'Event Name', helper: 'Shown on tickets.', error: 'Enter an event name.' }, slots: { default: () => h(UiInput) } })
    expect(field.get('input').attributes('aria-invalid')).toBe('true')
    expect(field.text()).toContain('Enter an event name.')
    expect(field.text()).not.toContain('Shown on tickets.')
  })
})

describe('UiInput', () => {
  it('keeps Khmer digits as typed', async () => {
    const input = await mountSuspended(UiInput)
    await input.get('input').setValue('បន្ទប់ ១២')
    expect(input.emitted('update:modelValue')).toEqual([['បន្ទប់ ១២']])
  })
})

describe('UiNumberInput', () => {
  const mountPrice = async () => {
    const price = ref<number | null>(120)
    const form = await mountSuspended(defineComponent(() => () => h(UiFormField, { label: 'Ticket Price' }, () =>
      h(UiNumberInput, { 'decimals': 2, 'suffix': 'USD', 'modelValue': price.value, 'onUpdate:modelValue': (v?: number | null) => price.value = v ?? null }))))
    return { price, form, input: form.get('input') }
  }

  it('gives a number and formats on blur', async () => {
    const { price, input } = await mountPrice()
    expect(input.element.value).toBe('120.00')
    await input.setValue('1240.5')
    expect(price.value).toBe(1240.5)
    expect(input.element.value).toBe('1240.5')
    await input.trigger('blur')
    expect(input.element.value).toBe('1,240.50')
    await input.setValue('')
    expect(price.value).toBeNull()
  })

  it('does not take Khmer digits and says how to fix it', async () => {
    const { price, form, input } = await mountPrice()
    await input.setValue('១២')
    expect(input.element.value).toBe('120.00')
    expect(price.value).toBe(120)
    expect(form.text()).toContain('Use the digits 0 to 9.')
    await input.setValue('12')
    expect(form.text()).not.toContain('Use the digits 0 to 9.')
  })
})

describe('UiDateInput', () => {
  it('shows the day in the company format, whatever the time zone', async () => {
    const date = await mountSuspended(UiDateInput, { props: { modelValue: '2026-12-14' } })
    expect(date.text()).toBe('14 Dec 2026')
  })

  const inField = (optional: boolean) => {
    const day = ref<string | null>('2026-12-14')
    return defineComponent(() => () => h(UiFormField, { label: 'End Date', optional }, () =>
      h(UiDateInput, { 'modelValue': day.value, 'onUpdate:modelValue': (v?: string | null) => day.value = v ?? null })))
  }

  it('can be cleared with × when the field is optional, and focus stays in it', async () => {
    const field = await mountSuspended(inField(true), { attachTo: document.body })
    await field.get('button[aria-label="Clear Date"]').trigger('click')
    expect(field.text()).toContain('Select Date')
    expect(field.find('button[aria-label="Clear Date"]').exists()).toBe(false)
    expect(document.activeElement?.id).toBe(field.get('label').attributes('for'))
    field.unmount()
  })

  it('has no × when the field is required', async () => {
    const field = await mountSuspended(inField(false))
    expect(field.find('button[aria-label="Clear Date"]').exists()).toBe(false)
  })
})

describe('choices', () => {
  it('UiCheckbox keeps its name when the label is hidden', async () => {
    const checkbox = await mountSuspended(UiCheckbox, { props: { label: 'Select Order', hideLabel: true, indeterminate: true } })
    const input = checkbox.get('input')
    expect(input.attributes('aria-label')).toBe('Select Order')
    expect(input.element.indeterminate).toBe(true)
    await input.setValue(true)
    expect(checkbox.emitted('update:modelValue')).toEqual([[true]])
  })

  it('UiRadioGroup picks one value', async () => {
    const group = await mountSuspended(UiRadioGroup, { props: { label: 'Discount', options: [{ value: 'percent', label: 'Percent' }, { value: 'fixed', label: 'Fixed' }] } })
    await group.findAll('input')[1]!.setValue(true)
    expect(group.emitted('update:modelValue')).toEqual([['fixed']])
  })
})
