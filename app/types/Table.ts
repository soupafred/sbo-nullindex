/** What a table body cell shows; decides its font, alignment and width. */
export type TableCellKind = 'text' | 'two-line' | 'mono' | 'numeric' | 'badge' | 'actions'

export interface TableColumn<T> {
  key: string
  /** Header label. Start Case in English; shown uppercase in DM Mono. */
  label: string
  /** Default 'text'. */
  kind?: TableCellKind
  /** Shows the sort control in the header. Sorting itself is up to the page (usually the API). */
  sortable?: boolean
  /** This column takes the spare width and truncates. Default: the first text or two-line column. */
  fill?: boolean
  /** Keep the label for screen readers only (the actions column). */
  hideLabel?: boolean
  /** Cell text, already formatted (useFormat). Default: the row's value at `key`. */
  value?: (row: T) => string
  /** Second line of a two-line cell (email, venue). */
  detail?: (row: T) => string
}

export type TableDensity = 'default' | 'compact'

export interface TableSort {
  key: string
  direction: 'ascending' | 'descending'
}

/** An applied filter, shown as a removable chip in the filter bar ("Status: Paid"). */
export interface AppliedFilter {
  key: string
  label: string
}
