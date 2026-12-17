/** One action in an actions menu (UiMenu). */
export interface MenuAction<V extends string = string> {
  value: V
  /** Start Case, verb first. Explain a disabled action here: "Archive (event is live)". */
  label: string
  /** From ICONS. */
  icon?: string
  /** Destructive: danger text, shown last after a divider. Confirm it before running. */
  danger?: boolean
  disabled?: boolean
}

/** One choice in a Select or Combobox menu. */
export interface MenuOption<V extends string = string> {
  value: V
  label: string
  /** From ICONS. */
  icon?: string
  disabled?: boolean
  /** Language of the label when it differs from the page, e.g. a language name. */
  lang?: string
}
