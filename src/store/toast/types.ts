export type ToastTone = 'success' | 'danger' | 'warning' | 'info'

export interface ToastItem {
  id: string
  tone: ToastTone
  title: string
  message?: string
  /** Milliseconds before it closes itself; 0 keeps it until dismissed. */
  duration: number
}

export interface ToastOptions {
  message?: string
  /** Milliseconds before it closes itself; 0 keeps it until dismissed. */
  duration?: number
}

export interface ToastState {
  toasts: readonly ToastItem[]
  /** Shows a toast and returns its id. */
  show: (tone: ToastTone, title: string, options?: ToastOptions) => string
  dismiss: (id: string) => void
  clear: () => void
}
