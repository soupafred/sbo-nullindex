import type { InjectionKey, Ref } from 'vue'

interface FormFieldContext {
  id: string
  /** Id of the helper or error text, when there is one. */
  describedBy: Ref<string | undefined>
  invalid: Ref<boolean>
  disabled: Ref<boolean>
  /** Marked "(Optional)": the value may be left empty or cleared. */
  optional: Ref<boolean>
  /** Problem the control itself noticed while typing. An error from the page wins over it. */
  notice: Ref<string | undefined>
}

const KEY: InjectionKey<FormFieldContext> = Symbol('form-field')

export function provideFormField(context: FormFieldContext) {
  provide(KEY, context)
}

/**
 * For controls: links them to the UiFormField around them (label, helper, error, disabled).
 * Outside a field it only reflects the control's own `disabled`; give it an `aria-label` then.
 */
export function useFormField(disabled: () => boolean | undefined) {
  const field = inject(KEY, null)
  const isDisabled = computed(() => !!disabled() || !!field?.disabled.value)

  const attrs = computed(() => {
    const a: Record<string, string | boolean | undefined> = { disabled: isDisabled.value || undefined }
    if (field) {
      a.id = field.id
      a['aria-invalid'] = field.invalid.value || undefined
      a['aria-describedby'] = field.describedBy.value
    }
    return a
  })

  return {
    disabled: isDisabled,
    optional: computed(() => !!field?.optional.value),
    /** For the focusable element. */
    attrs,
    /** For the element with `ui-control`. */
    classes: computed(() => ({ invalid: !!field?.invalid.value, disabled: isDisabled.value })),
    setNotice: (message: string | undefined) => {
      if (field) field.notice.value = message
    },
  }
}
