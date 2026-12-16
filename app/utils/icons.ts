/**
 * One icon per concept (Style Guide › Icons). Use these names instead of typing icon
 * names in components, so a concept always gets the same icon.
 *
 * - `lucide:*` for all product UI. Sizes: 16 tables/inputs/badges, 20 nav/buttons/tabs/menus,
 *   24 page headers/dialogs/empty states.
 * - `pixelarticons:*` only as retro accents (empty states at 32, Live marker).
 *   Never mix the two sets inside one component.
 *
 * Add an icon to the Figma Style Guide before adding it here.
 */
export const ICONS = {
  // Navigation
  overview: 'lucide:layout-dashboard',
  events: 'lucide:calendar-days',
  ticketTypes: 'lucide:ticket',
  orders: 'lucide:receipt',
  attendees: 'lucide:users',
  checkIn: 'lucide:scan-qr-code',
  qrCode: 'lucide:qr-code',
  coupons: 'lucide:ticket-percent',
  tag: 'lucide:tag',
  codes: 'lucide:barcode',
  redemptions: 'lucide:ticket-check',
  settings: 'lucide:settings',
  members: 'lucide:users-round',
  user: 'lucide:circle-user-round',
  company: 'lucide:building-2',

  // Actions
  add: 'lucide:plus',
  edit: 'lucide:pencil',
  duplicate: 'lucide:copy-plus',
  delete: 'lucide:trash-2',
  archive: 'lucide:archive',
  pause: 'lucide:pause',
  play: 'lucide:play',
  export: 'lucide:upload',
  import: 'lucide:import',
  download: 'lucide:download',
  filter: 'lucide:list-filter',
  sort: 'lucide:arrow-up-down',
  search: 'lucide:search',
  more: 'lucide:ellipsis',
  moreVertical: 'lucide:ellipsis-vertical',
  close: 'lucide:x',
  check: 'lucide:check',
  chevronDown: 'lucide:chevron-down',
  chevronUp: 'lucide:chevron-up',
  chevronLeft: 'lucide:chevron-left',
  chevronRight: 'lucide:chevron-right',
  chevronsUpDown: 'lucide:chevrons-up-down',
  arrowLeft: 'lucide:arrow-left',
  arrowRight: 'lucide:arrow-right',
  externalLink: 'lucide:external-link',
  copy: 'lucide:copy',
  refresh: 'lucide:refresh-cw',

  // Status and system
  info: 'lucide:info',
  warning: 'lucide:triangle-alert',
  error: 'lucide:circle-x',
  success: 'lucide:circle-check',
  lock: 'lucide:lock',
  show: 'lucide:eye',
  hide: 'lucide:eye-off',
  calendar: 'lucide:calendar',
  clock: 'lucide:clock',
  notifications: 'lucide:bell',
  globe: 'lucide:globe',
  language: 'lucide:languages',
  themeLight: 'lucide:sun',
  themeDark: 'lucide:moon',
  logout: 'lucide:log-out',
  menu: 'lucide:menu',
  sidebarCollapse: 'lucide:panel-left-close',
  sidebarExpand: 'lucide:panel-left-open',
  help: 'lucide:circle-help',
  location: 'lucide:map-pin',
  offline: 'lucide:wifi-off',

  // Retro accents (pixelarticons) — empty states and Live only
  retroEmptyInbox: 'pixelarticons:inbox',
  retroNoResults: 'pixelarticons:search',
  retroEmptyFolder: 'pixelarticons:folder',
  retroNoEvents: 'pixelarticons:calendar',
  retroNoAttendees: 'pixelarticons:users',
  retroNoCoupons: 'pixelarticons:gift',
  retroLive: 'pixelarticons:radio',
  retroSignal: 'pixelarticons:signal',
  retroZap: 'pixelarticons:zap',
  retroSparkle: 'pixelarticons:sparkle',
  retroLoading: 'pixelarticons:hourglass',
  retroAlert: 'pixelarticons:warning-diamond',
  retroStar: 'pixelarticons:star',
  retroTrophy: 'pixelarticons:trophy',
  retroLock: 'pixelarticons:lock',
  retroAllClear: 'pixelarticons:check-double',
} as const

export type IconName = typeof ICONS[keyof typeof ICONS]
