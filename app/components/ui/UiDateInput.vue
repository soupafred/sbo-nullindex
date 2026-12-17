<script setup lang="ts">
import type { DateValue } from '@internationalized/date'
import { parseDate, today as todayIn } from '@internationalized/date'
import { CalendarCell, CalendarCellTrigger, CalendarGrid, CalendarGridBody, CalendarGridHead, CalendarGridRow, CalendarHeadCell, CalendarHeader, CalendarNext, CalendarPrev, CalendarRoot, PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'

/*
 * Figma › Components › Input, Type = Date, with the Date picker, Kind = Single (drawn, approval
 * pending). The model is a calendar day, "2026-12-14", without time or zone. It is shown in the
 * company's date format, and "today" is today in the company's time zone.
 * In an optional UiFormField the value can be cleared: × in the field once set, and Clear in
 * the picker footer (design team, 17 Dec 2026). Required dates have neither.
 */
defineOptions({ inheritAttrs: false })

const { placeholder = undefined, disabled = false, min = undefined, max = undefined } = defineProps<{
  placeholder?: string
  disabled?: boolean
  /** First and last day that can be picked, "2026-12-14". */
  min?: string
  max?: string
}>()
const model = defineModel<string | null>({ default: null })

const { t, locale } = useI18n()
const format = useFormat()
const { settings } = useFormatSettings()
const { attrs, classes, optional, disabled: isDisabled } = useFormField(() => disabled)
const trigger = useTemplateRef<HTMLButtonElement>('trigger')

const value = computed(() => model.value ? parseDate(model.value) : undefined)
const today = shallowRef<DateValue>()
const month = shallowRef<DateValue>()
const open = ref(false)

function onOpen(isOpen: boolean) {
  if (isOpen) {
    today.value = todayIn(settings.value.timeZone)
    month.value = value.value ?? today.value
  }
  open.value = isOpen
}

// Browsers have no Khmer date names (see utils/format.ts), so name the days for screen readers.
const dayLabel = (day: DateValue) => locale.value === 'km' ? { 'aria-label': `${day.day} ${formatMonthYear(day.toString(), 'km')}` } : {}

function pick(day: unknown) {
  if (!day) return
  model.value = String(day)
  open.value = false
}

/** × in the field: clear and stay in the field (the × itself goes away). */
function clear() {
  model.value = null
  trigger.value?.focus()
}

/** Clear in the footer: closing returns focus to the field. */
function clearAndClose() {
  model.value = null
  open.value = false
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
            <span :class="['value', { placeholder: !model }]">{{ model ? format.date(model, 'UTC') : placeholder ?? t('form.selectDate') }}</span>
          </button>
        </PopoverTrigger>
        <button
          v-if="optional && model && !isDisabled"
          type="button"
          class="clear"
          :aria-label="t('form.clearDate')"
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
        :aria-label="t('form.selectDate')"
        @open-auto-focus.prevent
      >
        <CalendarRoot
          v-slot="{ grid }"
          v-model:placeholder="month"
          :model-value="value"
          :min-value="min ? parseDate(min) : undefined"
          :max-value="max ? parseDate(max) : undefined"
          locale="en-US"
          :calendar-label="t('form.selectDate')"
          :week-starts-on="1"
          prevent-deselect
          disable-days-outside-current-view
          initial-focus
          @update:model-value="pick"
        >
          <CalendarHeader class="header">
            <CalendarPrev as-child>
              <UiButton
                class="nav"
                variant="ghost"
                size="small"
                :icon="ICONS.chevronLeft"
                :aria-label="t('form.previousMonth')"
              />
            </CalendarPrev>
            <span class="month">{{ month && formatMonthYear(month.toString(), locale) }}</span>
            <CalendarNext as-child>
              <UiButton
                class="nav"
                variant="ghost"
                size="small"
                :icon="ICONS.chevronRight"
                :aria-label="t('form.nextMonth')"
              />
            </CalendarNext>
          </CalendarHeader>
          <CalendarGrid
            v-for="m in grid"
            :key="m.value.toString()"
          >
            <CalendarGridHead>
              <CalendarGridRow>
                <CalendarHeadCell
                  v-for="d in t('form.weekdays').split(' ')"
                  :key="d"
                  class="type-mono-label"
                >
                  {{ d }}
                </CalendarHeadCell>
              </CalendarGridRow>
            </CalendarGridHead>
            <CalendarGridBody>
              <CalendarGridRow
                v-for="(week, i) in m.rows"
                :key="i"
              >
                <CalendarCell
                  v-for="day in week"
                  :key="day.toString()"
                  :date="day"
                >
                  <CalendarCellTrigger
                    :day="day"
                    :month="m.value"
                    v-bind="dayLabel(day)"
                    :class="['day', { 'is-today': today && day.compare(today) === 0 }]"
                  >
                    {{ day.day }}
                  </CalendarCellTrigger>
                </CalendarCell>
              </CalendarGridRow>
            </CalendarGridBody>
          </CalendarGrid>
        </CalendarRoot>
        <div
          v-if="optional"
          class="footer"
        >
          <UiButton
            variant="ghost"
            size="small"
            :disabled="!model"
            @click="clearAndClose"
          >
            {{ t('form.clear') }}
          </UiButton>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<!-- Not scoped: the calendar renders at the end of <body>. -->
<style>
/* The trigger fills the field, so its whole area opens the picker; × sits beside it. */
.ui-date-input { padding: 0; }
.ui-date-input:has(> [data-state="open"]) { border-color: var(--border-input-hover); }
.ui-date-input .trigger {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--space-8);
  min-width: 0;
  height: 100%;
  padding: 0 var(--space-12);
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: start;
}
.ui-date-input .trigger:enabled { cursor: pointer; }
.ui-date-input .trigger:has(+ .clear) { padding-right: 0; }
.ui-date-input .clear {
  display: flex;
  flex: none;
  margin-right: var(--space-12);
  padding: 0;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--text-secondary);
  cursor: pointer;
}
@media (hover: hover) {
  .ui-date-input .clear:hover { color: var(--text-primary); }
}
.ui-date-input .clear .iconify { color: inherit; }
.ui-date-picker .footer { display: flex; margin-top: var(--space-8); }
.ui-date-picker { padding: var(--space-12); }
.ui-date-picker .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-8); }
.ui-date-picker .nav.nav { width: var(--size-control-sm); padding: 0; }
.ui-date-picker .month { font: var(--type-label-lg-strong); }
.ui-date-picker table { border-spacing: 0; }
.ui-date-picker th { width: 36px; height: 20px; padding: 0; color: var(--text-secondary); text-align: center; vertical-align: top; }
.ui-date-picker td { padding: var(--space-2) 0 0; }
.ui-date-picker tbody tr:first-child td { padding-top: var(--space-8); }
.ui-date-picker .day {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  font: var(--type-label-md);
  cursor: pointer;
}
@media (hover: hover) {
  .ui-date-picker .day:hover { background: var(--action-secondary); }
}
.ui-date-picker .day:is([data-disabled], [data-outside-view]) { background: none; color: var(--text-disabled); cursor: default; }
.ui-date-picker .day[data-selected]:not([data-outside-view]) { background: var(--action-primary); color: var(--action-on-primary); font: var(--type-label-md-strong); }
.ui-date-picker .day:focus-visible { z-index: 1; }
.ui-date-picker .is-today { font: var(--type-label-md-strong); }
.ui-date-picker .is-today::after {
  content: "";
  position: absolute;
  bottom: var(--space-4);
  width: var(--space-4);
  height: var(--space-4);
  border-radius: var(--radius-full);
  background: var(--accent-default);
}
</style>
