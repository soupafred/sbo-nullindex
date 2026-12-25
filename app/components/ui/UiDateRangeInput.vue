<script setup lang="ts">
import type { DateRange, DateValue } from 'reka-ui'
import type { CalendarRange } from '~/types/CalendarRange'
import { parseDate, today as todayIn } from '@internationalized/date'
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger, RangeCalendarCell, RangeCalendarCellTrigger, RangeCalendarGrid, RangeCalendarGridBody, RangeCalendarGridHead, RangeCalendarGridRow, RangeCalendarHeadCell, RangeCalendarHeader, RangeCalendarNext, RangeCalendarPrev, RangeCalendarRoot } from 'reka-ui'

/*
 * Date range input with the range Date picker (design system › Overlays). The model is two
 * calendar days, { start: "2026-12-14", end: "2026-12-18" }, without time or zone, shown as
 * one range in the user's date format.
 * Picking two days only marks them: the range shows on its own line above Clear and Apply,
 * in the user's date format, and Apply sets it. The month title is always the full month and year.
 * Clear empties the marks; closing without Apply keeps the old value.
 * In an optional UiFormField the value can be removed: × in the field, or Clear then Apply.
 */
defineOptions({ inheritAttrs: false })

const { placeholder = undefined, disabled = false, min = undefined, max = undefined } = defineProps<{
  placeholder?: string
  disabled?: boolean
  /** First and last day that can be picked, "2026-12-14". */
  min?: string
  max?: string
}>()
const model = defineModel<CalendarRange | null>({ default: null })

const { t, locale } = useI18n()
const format = useFormat()
const { settings } = useFormatSettings()
const { attrs, classes, optional, disabled: isDisabled } = useFormField(() => disabled)
const trigger = useTemplateRef<HTMLButtonElement>('trigger')

const open = ref(false)
const draft = shallowRef<DateRange>({ start: undefined, end: undefined })
const today = shallowRef<DateValue>()
const month = shallowRef<DateValue>()

const label = computed(() => model.value && format.dateRange(model.value.start, model.value.end, 'UTC'))
const summary = computed(() => {
  const { start, end } = draft.value
  if (start && end) return format.dateRange(start.toString(), end.toString(), 'UTC')
  return start ? format.date(start.toString(), 'UTC') : ''
})
const complete = computed(() => !!draft.value.start && !!draft.value.end)
const canApply = computed(() => complete.value || (optional.value && !draft.value.start && !!model.value))

function onOpen(isOpen: boolean) {
  if (isOpen) {
    today.value = todayIn(settings.value.timeZone)
    draft.value = model.value
      ? { start: parseDate(model.value.start), end: parseDate(model.value.end) }
      : { start: undefined, end: undefined }
    month.value = draft.value.start ?? today.value
  }
  open.value = isOpen
}

// Browsers have no Khmer date names (see utils/format.ts), so name the days for screen readers.
const dayLabel = (day: DateValue) => locale.value === 'km' ? { 'aria-label': `${day.day} ${formatMonthYear(day.toString(), 'km')}` } : {}

function apply() {
  const { start, end } = draft.value
  model.value = start && end ? { start: start.toString(), end: end.toString() } : null
  open.value = false
}

function clearDraft() {
  draft.value = { start: undefined, end: undefined }
}

/** × in the field: clear and stay in the field (the × itself goes away). */
function clear() {
  model.value = null
  trigger.value?.focus()
}
</script>

<template>
  <PopoverRoot
    :open="open"
    @update:open="onOpen"
  >
    <PopoverAnchor as-child>
      <div :class="['ui-control', 'ui-date-input', classes]">
        <!-- Our own button, so the field's id wins over Reka's and the label points at it. -->
        <PopoverTrigger as-child>
          <button
            ref="trigger"
            type="button"
            class="trigger"
            v-bind="{ ...$attrs, ...attrs }"
          >
            <Icon
              :name="ICONS.calendar"
              size="16"
            />
            <span :class="['value', { placeholder: !model }]">{{ label || (placeholder ?? t('overlay.selectDates')) }}</span>
          </button>
        </PopoverTrigger>
        <button
          v-if="optional && model && !isDisabled"
          type="button"
          class="clear"
          :aria-label="t('overlay.clearDates')"
          @click="clear"
        >
          <Icon
            :name="ICONS.close"
            size="16"
          />
        </button>
      </div>
    </PopoverAnchor>
    <PopoverPortal>
      <PopoverContent
        class="ui-popup ui-date-picker"
        align="start"
        :side-offset="4"
        :collision-padding="8"
        :aria-label="t('overlay.selectDates')"
        @open-auto-focus.prevent
      >
        <RangeCalendarRoot
          v-slot="{ grid }"
          v-model="draft"
          v-model:placeholder="month"
          :min-value="min ? parseDate(min) : undefined"
          :max-value="max ? parseDate(max) : undefined"
          locale="en-US"
          :calendar-label="t('overlay.selectDates')"
          :week-starts-on="1"
          disable-days-outside-current-view
          initial-focus
        >
          <RangeCalendarHeader class="header">
            <RangeCalendarPrev as-child>
              <UiButton
                class="nav"
                variant="ghost"
                size="small"
                :icon="ICONS.chevronLeft"
                :aria-label="t('form.previousMonth')"
              />
            </RangeCalendarPrev>
            <span class="month">{{ month && formatMonthYear(month.toString(), locale) }}</span>
            <RangeCalendarNext as-child>
              <UiButton
                class="nav"
                variant="ghost"
                size="small"
                :icon="ICONS.chevronRight"
                :aria-label="t('form.nextMonth')"
              />
            </RangeCalendarNext>
          </RangeCalendarHeader>
          <RangeCalendarGrid
            v-for="m in grid"
            :key="m.value.toString()"
          >
            <RangeCalendarGridHead>
              <RangeCalendarGridRow>
                <RangeCalendarHeadCell
                  v-for="d in t('form.weekdays').split(' ')"
                  :key="d"
                  class="type-mono-label"
                >
                  {{ d }}
                </RangeCalendarHeadCell>
              </RangeCalendarGridRow>
            </RangeCalendarGridHead>
            <RangeCalendarGridBody>
              <RangeCalendarGridRow
                v-for="(week, i) in m.rows"
                :key="i"
              >
                <RangeCalendarCell
                  v-for="day in week"
                  :key="day.toString()"
                  :date="day"
                >
                  <RangeCalendarCellTrigger
                    :day="day"
                    :month="m.value"
                    v-bind="dayLabel(day)"
                    :class="['day', { 'is-today': today && day.compare(today) === 0 }]"
                  >
                    {{ day.day }}
                  </RangeCalendarCellTrigger>
                </RangeCalendarCell>
              </RangeCalendarGridRow>
            </RangeCalendarGridBody>
          </RangeCalendarGrid>
        </RangeCalendarRoot>
        <div class="footer range">
          <p
            class="summary"
            aria-live="polite"
          >
            {{ summary }}
          </p>
          <div class="footer-actions">
            <UiButton
              variant="ghost"
              size="small"
              @click="clearDraft"
            >
              {{ t('form.clear') }}
            </UiButton>
            <UiButton
              size="small"
              :disabled="!canApply"
              @click="apply"
            >
              {{ t('overlay.apply') }}
            </UiButton>
          </div>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
