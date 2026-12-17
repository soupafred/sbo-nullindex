export type ToastKind = 'success' | 'error' | 'info'

export interface ToastOptions {
  /** success (also for Undo), error (stays until closed, offer Try Again), info. */
  kind?: ToastKind
  /** Past tense with the object, sentence case: "Event archived." */
  message: string
  /** One action: Undo, Try Again, Download. The toast closes after it runs. */
  action?: { label: string, onClick: () => void }
}

export interface Toast extends Required<Pick<ToastOptions, 'kind' | 'message'>> {
  id: number
  action?: ToastOptions['action']
}

/** Toasts stack up to 3; the oldest goes first. */
const MAX_TOASTS = 3

// Module scope on purpose: one queue for the page. Toasts only come from user actions,
// so `show` does nothing on the server and requests never share this list.
const toasts = ref<Toast[]>([])
let nextId = 1

/**
 * Quick confirmation after an action, shown by <UiToastRegion> (bottom right). Success and
 * info hide after 6 s (paused while hovered or focused); errors stay until closed.
 * Reversible actions run at once and offer Undo instead of asking "Are you sure?".
 */
export function useToast() {
  function show(options: ToastOptions): number | undefined {
    if (import.meta.server) return
    const toast: Toast = { id: nextId++, kind: options.kind ?? 'success', message: options.message, action: options.action }
    toasts.value = [...toasts.value, toast].slice(-MAX_TOASTS)
    return toast.id
  }

  function dismiss(id: number) {
    toasts.value = toasts.value.filter(toast => toast.id !== id)
  }

  return { toasts: readonly(toasts), show, dismiss }
}
