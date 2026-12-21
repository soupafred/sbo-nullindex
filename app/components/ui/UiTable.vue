<script setup lang="ts" generic="T">
import type { TableColumn, TableDensity, TableSort } from '~/types/Table'

/*
 * Table (design system › Data: table header cell, table cell, table row, table list
 * pieces), on a raised card.
 * - Card, top to bottom: toolbar with the filter bar, result count, header, select-all
 *   offer, rows, footer with pagination (a line above it), then the bulk action bar.
 * - Header: 40 high on the table header fill with a darker line under it, DM Mono
 *   uppercase labels. Sortable columns show chevrons; the sorted one turns primary with
 *   an up or down chevron.
 * - Rows: 44 high, or 36 when compact (every row together). Hover gives the row a
 *   neutral fill, except while the pointer is on its checkbox or More button. A selected
 *   row has the selected fill, a 3px accent bar on the left and a checked box.
 * - Clickable rows (rowTo): the whole row opens the record, with no underline; keyboard
 *   focus rings the row and Enter opens it.
 * - Cells: text truncates; two-line for a name and its detail (default density only);
 *   DM Mono for IDs (secondary) and numbers (right aligned, tabular); a badge for status;
 *   actions as a ghost icon button with a menu, last.
 * - The checkbox column only appears on tables with bulk actions. The header box selects
 *   the rows on this page; when more rows match, a row under the header offers to select
 *   all of them, then to clear. Unchecking any row goes back to page selection.
 * - First load shows skeleton rows of the real height. A refresh keeps the rows, count
 *   and controls usable, marks the table busy and, after 300 ms, sweeps a bar along the
 *   bottom of the header.
 * - No rows: the empty state replaces the table (never an empty table); toolbar and
 *   count stay.
 * - Wide tables scroll sideways inside the card; the page never does.
 * Slots: `toolbar` (UiFilterBar), `count` (UiResultCount), `cell-<key>` ({ row }),
 * `empty`, `footer` (pagination) and `bulk` (the bulk action bar, outside the sideways
 * scroll so it can stick).
 */
const {
  columns,
  rows,
  rowKey,
  caption,
  rowLabel = undefined,
  rowTo = undefined,
  density = 'default',
  selectable = false,
  total = undefined,
  noun = undefined,
  loading = false,
  skeletonRows = 5,
} = defineProps<{
  columns: TableColumn<T>[]
  rows: T[]
  /** Stable id of a row. */
  rowKey: (row: T) => string
  /** What the table lists, for screen readers ("Orders"). */
  caption: string
  /** Names a row for its checkbox ("ORD-10482" → "Select ORD-10482"). Needed when selectable. */
  rowLabel?: (row: T) => string
  /** Makes rows clickable: where a row leads. */
  rowTo?: (row: T) => string
  density?: TableDensity
  /** Adds the checkbox column. Only for tables with bulk actions. */
  selectable?: boolean
  /** Rows matching across all pages; enables the select-all offer. */
  total?: number
  /** The rows' noun for a count, already translated and pluralized ("1 order", "20 orders"). */
  noun?: (count: number) => string
  /** Data is loading: skeleton rows when there are none yet, a refresh bar otherwise. */
  loading?: boolean
  skeletonRows?: number
}>()

const selected = defineModel<string[]>('selected', { default: () => [] })
/** Every matching row is selected, including other pages. */
const allSelected = defineModel<boolean>('allSelected', { default: false })
const sort = defineModel<TableSort | null>('sort', { default: null })

const { t } = useI18n()
const { number } = useFormat()

const fillKey = computed(() => (columns.find(c => c.fill)
  ?? columns.find(c => !c.kind || c.kind === 'text' || c.kind === 'two-line'))?.key)
const columnCount = computed(() => columns.length + (selectable ? 1 : 0))

const firstLoad = computed(() => loading && rows.length === 0)
const refreshing = computed(() => loading && rows.length > 0)
const empty = computed(() => !loading && rows.length === 0)

function text(row: T, column: TableColumn<T>) {
  if (column.value) return column.value(row)
  const value = (row as Record<string, unknown>)[column.key]
  return value == null ? '' : String(value)
}

function cellClass(column: TableColumn<T>) {
  return [column.kind ?? 'text', { fill: column.key === fillKey.value }]
}

// Selection covers the rows on this page; the offer extends it to every matching row.
const pageKeys = computed(() => rows.map(rowKey))
const selectedSet = computed(() => new Set(selected.value))
const pageSelected = computed(() => pageKeys.value.filter(k => selectedSet.value.has(k)).length)
const allOnPage = computed(() => pageKeys.value.length > 0 && pageSelected.value === pageKeys.value.length)
const offer = computed(() => selectable && !!noun && total !== undefined
  && total > rows.length && (allOnPage.value || allSelected.value))

function toggleRow(key: string, on: boolean) {
  if (!on) allSelected.value = false
  selected.value = on
    ? [...selected.value, key]
    : selected.value.filter(k => k !== key)
}
function togglePage(on: boolean) {
  const page = new Set(pageKeys.value)
  const others = selected.value.filter(k => !page.has(k))
  if (!on) allSelected.value = false
  selected.value = on ? [...others, ...pageKeys.value] : others
}
function clearSelection() {
  allSelected.value = false
  selected.value = []
}

function ariaSort(column: TableColumn<T>) {
  if (!column.sortable) return undefined
  return sort.value?.key === column.key ? sort.value.direction : 'none'
}
function toggleSort(column: TableColumn<T>) {
  sort.value = {
    key: column.key,
    direction: sort.value?.key === column.key && sort.value.direction === 'ascending' ? 'descending' : 'ascending',
  }
}
function sortIcon(column: TableColumn<T>) {
  if (sort.value?.key !== column.key) return ICONS.chevronsUpDown
  return sort.value.direction === 'ascending' ? ICONS.chevronUp : ICONS.chevronDown
}

// Clicks on the row's own controls (checkbox, More, links in cells) don't open it.
const INTERACTIVE = 'a, button, input, label, select, textarea, [role="menuitem"]'
const router = useRouter()
function open(event: MouseEvent | KeyboardEvent, row: T) {
  if (!rowTo || (event.target as HTMLElement).closest(INTERACTIVE)) return
  const to = rowTo(row)
  if (event.metaKey || event.ctrlKey) window.open(router.resolve(to).href, '_blank')
  else navigateTo(to)
}
</script>

<template>
  <div :class="['card', density]">
    <div
      v-if="$slots.toolbar"
      class="toolbar"
    >
      <slot name="toolbar" />
    </div>
    <slot name="count" />
    <div
      v-if="!empty"
      class="body"
    >
      <UiProgressBar
        v-if="refreshing"
        class="refresh"
        :label="t('table.refreshing')"
      />
      <div class="scroll">
        <table :aria-busy="loading || undefined">
          <caption>{{ caption }}</caption>
          <thead>
            <tr>
              <th
                v-if="selectable"
                class="check"
                scope="col"
              >
                <UiCheckbox
                  :model-value="allOnPage"
                  :indeterminate="pageSelected > 0 && !allOnPage"
                  :label="t('table.selectPage')"
                  :disabled="rows.length === 0"
                  hide-label
                  @update:model-value="togglePage"
                />
              </th>
              <th
                v-for="column in columns"
                :key="column.key"
                :class="cellClass(column)"
                scope="col"
                :aria-sort="ariaSort(column)"
              >
                <span
                  v-if="column.hideLabel"
                  class="visually-hidden"
                >{{ column.label }}</span>
                <button
                  v-else-if="column.sortable"
                  type="button"
                  :class="['sort', { active: sort?.key === column.key }]"
                  @click="toggleSort(column)"
                >
                  <span class="type-mono-label">{{ column.label }}</span>
                  <Icon
                    :name="sortIcon(column)"
                    size="16"
                  />
                </button>
                <span
                  v-else
                  class="type-mono-label"
                >{{ column.label }}</span>
              </th>
            </tr>
          </thead>
          <tbody v-if="firstLoad">
            <tr
              v-for="n in skeletonRows"
              :key="n"
            >
              <td
                v-if="selectable"
                class="check"
              />
              <td
                v-for="column in columns"
                :key="column.key"
                :class="cellClass(column)"
              >
                <UiSkeleton class="bone" />
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr
              v-if="offer && noun && total !== undefined"
              class="offer"
            >
              <td :colspan="columnCount">
                <template v-if="allSelected">
                  {{ t('table.allSelected', { total: number(total), noun: noun(total) }) }}
                  <button
                    type="button"
                    @click="clearSelection"
                  >
                    {{ t('table.clearSelection') }}
                  </button>
                </template>
                <template v-else>
                  {{ t('table.pageSelected', { count: number(rows.length), noun: noun(rows.length) }) }}
                  <button
                    type="button"
                    @click="allSelected = true"
                  >
                    {{ t('table.selectAll', { total: number(total), noun: noun(total) }) }}
                  </button>
                </template>
              </td>
            </tr>
            <tr
              v-for="row in rows"
              :key="rowKey(row)"
              :class="{ selected: selectedSet.has(rowKey(row)), clickable: !!rowTo }"
              :tabindex="rowTo ? 0 : undefined"
              @click="open($event, row)"
              @keydown.enter.self="open($event, row)"
            >
              <td
                v-if="selectable"
                class="check"
              >
                <UiCheckbox
                  :model-value="selectedSet.has(rowKey(row))"
                  :label="t('table.selectRow', { name: rowLabel ? rowLabel(row) : rowKey(row) })"
                  hide-label
                  @update:model-value="on => toggleRow(rowKey(row), on)"
                />
              </td>
              <td
                v-for="column in columns"
                :key="column.key"
                :class="cellClass(column)"
              >
                <slot
                  :name="`cell-${column.key}`"
                  :row="row"
                >
                  <template v-if="column.kind === 'two-line'">
                    <span class="line">{{ text(row, column) }}</span>
                    <span class="line detail">{{ column.detail?.(row) }}</span>
                  </template>
                  <span
                    v-else
                    class="line"
                  >{{ text(row, column) }}</span>
                </slot>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <slot
      v-if="empty"
      name="empty"
    />
    <div
      v-if="$slots.footer && !empty"
      class="footer"
    >
      <slot name="footer" />
    </div>
    <slot name="bulk" />
  </div>
</template>

<style scoped>
.card {
  position: relative;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  background: var(--bg-raised);
  box-shadow: var(--elevation-sm);
  /* clip, not hidden: rounds the corners without breaking the sticky bulk bar. */
  overflow: clip;
}
.toolbar { padding: var(--space-12) var(--space-16); }
.body { position: relative; }
.scroll { overflow-x: auto; }

table {
  width: 100%;
  border-collapse: collapse;
}
caption,
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

th,
td {
  padding: 0 var(--space-16);
  border-bottom: 1px solid var(--border-default);
  text-align: start;
  white-space: nowrap;
}
th {
  height: var(--size-row-header);
  border-bottom-color: var(--border-table-header);
  background: var(--bg-table-header);
  color: var(--text-secondary);
}
td {
  height: var(--size-row-default);
  color: var(--text-primary);
  font: var(--type-body-md);
}
.compact td { height: var(--size-row-compact); }
/* The footer draws the line above it. */
.card:has(.footer) tbody tr:last-child td { border-bottom: 0; }

/* Rows */
tbody tr { background: var(--bg-raised); }
@media (hover: hover) {
  tbody tr:not(.offer):hover:not(:has(.check:hover, .actions:hover)) { background: var(--bg-hover); }
}
tbody tr.selected { background: var(--bg-selected); }
tbody tr.selected > td:first-child { box-shadow: inset 3px 0 var(--accent-default); }
tr.clickable { cursor: pointer; }
tr.clickable:focus-visible {
  outline: 2px solid var(--border-focus-ring);
  outline-offset: -2px;
}

/* Select-all offer: compact row on the surface fill, message and an underlined action. */
.offer td {
  height: var(--size-row-compact);
  background: var(--bg-surface);
  font: var(--type-body-sm);
  text-align: center;
}
.offer button {
  margin-inline-start: var(--space-6);
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: var(--type-label-md-strong);
  text-decoration: underline;
  cursor: pointer;
}

/* Columns. Fixed columns are sized by padding: a fill column would squeeze a plain width. */
.check { width: 16px; padding: 0 var(--space-16); text-align: center; } /* 48 wide */
.check :deep(.ui-choice) { justify-content: center; vertical-align: middle; }
.actions { width: 32px; padding: 0 var(--space-8) 0 var(--space-16); text-align: end; } /* 56 wide */
.numeric { text-align: end; }
.fill { width: 100%; min-width: 200px; max-width: 0; }
.fill .line { overflow: hidden; text-overflow: ellipsis; }
.line { display: block; }
.two-line .line { font: var(--type-body-md); }
.two-line .detail { color: var(--text-secondary); font: var(--type-body-sm); }
td.mono { color: var(--text-secondary); font: var(--type-mono-code); }
td.numeric { font: var(--type-mono-code); font-variant-numeric: tabular-nums; }

/* Header sort control */
.sort {
  display: inline-flex;
  align-items: center;
  gap: var(--space-4);
  height: 100%;
  min-height: 24px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
}
.sort.active { color: var(--text-primary); }

/* Skeleton rows match the real row height. */
.bone { width: 60%; max-width: 160px; }
.numeric .bone, .actions .bone { margin-inline-start: auto; }
.actions .bone { width: 16px; }

/* Refresh bar along the bottom of the header, shown only after the spinner delay. */
.refresh {
  position: absolute;
  z-index: 1;
  top: calc(var(--size-row-header) - 4px);
  inset-inline: 0;
  border-radius: 0;
  opacity: 0;
  animation: appear 1ms var(--delay-spinner) forwards;
}
@keyframes appear { to { opacity: 1; } }

.footer {
  padding: var(--space-12) var(--space-16);
  border-top: 1px solid var(--border-default);
}
</style>
