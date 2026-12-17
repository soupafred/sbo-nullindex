<script setup lang="ts">
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'

/*
 * Dialog (design system › Overlays), on a scrim.
 * - Form (520): a short task that needs focus, such as "Add Ticket Type". Fields go in the
 *   default slot; Enter or the primary button emits `action`. Focus starts on the first field.
 * - Confirm (440): only for destructive or irreversible actions (delete forever, refund,
 *   send emails). Title names the action and the thing ("Delete Phnom Penh Jazz Night?"),
 *   the description says what else is lost, and the danger button repeats the verb
 *   ("Delete Event"). Focus starts on Cancel. For reversible actions use an Undo toast.
 * Escape, the backdrop, Cancel and × close it without acting; focus returns to the opener.
 * The dialog stays open after `action`: close it when the work succeeds, and set `loading`
 * meanwhile.
 *
 *   <UiDialog v-model:open="open" :title :action-label @action="save">
 *     <template #trigger><UiButton>…</UiButton></template>   optional opener
 *     <UiFormField …>…</UiFormField>
 *   </UiDialog>
 */
const { kind = 'form', description = undefined, loading = false } = defineProps<{
  kind?: 'form' | 'confirm'
  title: string
  /** Form: a line under the title. Confirm: the body, what else is lost. */
  description?: string
  /** Verb + noun in Start Case: "Add Ticket Type", "Delete Event". */
  actionLabel: string
  loading?: boolean
}>()
const emit = defineEmits<{ action: [] }>()
const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()

function onOpenFocus(event: Event) {
  event.preventDefault()
  const content = event.target as HTMLElement
  const target = kind === 'confirm'
    ? content.querySelector<HTMLElement>('[data-cancel]')
    : firstFocusable(content.querySelector('.sheet-body')) ?? content.querySelector<HTMLElement>('[data-cancel]')
  target?.focus()
}
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger
      v-if="$slots.trigger"
      as-child
    >
      <slot name="trigger" />
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="ui-scrim" />
      <DialogContent
        :class="['ui-sheet', 'ui-dialog', kind]"
        :role="kind === 'confirm' ? 'alertdialog' : 'dialog'"
        v-bind="description ? {} : { 'aria-describedby': undefined }"
        @open-auto-focus="onOpenFocus"
      >
        <div class="sheet-header">
          <div class="sheet-heading">
            <DialogTitle class="sheet-title">
              {{ title }}
            </DialogTitle>
            <DialogDescription
              v-if="description && kind === 'form'"
              class="sheet-description"
            >
              {{ description }}
            </DialogDescription>
          </div>
          <UiIconButton
            :icon="ICONS.close"
            :label="t('feedback.close')"
            size="small"
            @click="open = false"
          />
        </div>
        <component
          :is="kind === 'form' ? 'form' : 'div'"
          v-bind="kind === 'form' ? { novalidate: true } : {}"
          class="sheet-content"
          @submit.prevent="emit('action')"
        >
          <div class="sheet-body">
            <DialogDescription
              v-if="description && kind === 'confirm'"
              class="sheet-description"
            >
              {{ description }}
            </DialogDescription>
            <slot />
          </div>
          <div class="sheet-footer">
            <DialogClose as-child>
              <UiButton
                variant="ghost"
                data-cancel
              >
                {{ t('overlay.cancel') }}
              </UiButton>
            </DialogClose>
            <UiButton
              :type="kind === 'form' ? 'submit' : 'button'"
              :variant="kind === 'confirm' ? 'danger' : 'primary'"
              :loading="loading"
              @click="kind === 'confirm' && emit('action')"
            >
              {{ actionLabel }}
            </UiButton>
          </div>
        </component>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
