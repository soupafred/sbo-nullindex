<script setup lang="ts">
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'

/*
 * Drawer (design system › Overlays): a side sheet that slides in from the right, to edit a
 * record without leaving its list (coupon, attendee, ticket type). Fields go in the default
 * slot and scroll; the footer with Cancel and the primary action stays put. Long forms with
 * several sections belong on their own page.
 * Focus starts on the first field and returns to the opener; Escape, the backdrop, Cancel and
 * × close it without saving. It stays open after `action`: close it when the save succeeds,
 * and set `loading` meanwhile.
 *
 *   <UiDrawer v-model:open="open" :title :description :action-label @action="save">
 *     <UiFormField …>…</UiFormField>
 *   </UiDrawer>
 */
const { description = undefined, loading = false } = defineProps<{
  title: string
  /** A line under the title, e.g. the record's code and creation date. */
  description?: string
  /** Verb + noun in Start Case: "Save Changes". */
  actionLabel: string
  loading?: boolean
}>()
const emit = defineEmits<{ action: [] }>()
const open = defineModel<boolean>('open', { default: false })
const { t } = useI18n()

function onOpenFocus(event: Event) {
  event.preventDefault()
  const content = event.target as HTMLElement
  ;(firstFocusable(content.querySelector('.sheet-body')) ?? content.querySelector<HTMLElement>('[data-cancel]'))?.focus()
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
        class="ui-sheet ui-drawer"
        v-bind="description ? {} : { 'aria-describedby': undefined }"
        @open-auto-focus="onOpenFocus"
      >
        <div class="sheet-header">
          <div class="sheet-heading">
            <DialogTitle class="sheet-title">
              {{ title }}
            </DialogTitle>
            <DialogDescription
              v-if="description"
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
        <form
          novalidate
          class="sheet-content"
          @submit.prevent="emit('action')"
        >
          <div class="sheet-body">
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
              type="submit"
              :loading="loading"
            >
              {{ actionLabel }}
            </UiButton>
          </div>
        </form>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
