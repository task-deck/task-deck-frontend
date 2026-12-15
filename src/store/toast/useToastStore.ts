/**
 * Toast notifications for the whole app. <Toaster /> (mounted once in the root
 * route) renders whatever is in this store, so any component, hook or plain
 * function can raise one, including code outside React (e.g. API helpers).
 *
 * @example
 * ```ts
 * import { toast } from '@/store/toast'
 *
 * toast.success('Invitation sent', 'ra@gmail.com was invited.')
 * toast.danger('Could not update', error.message)
 * ```
 */

import { create } from 'zustand'
import type { ToastOptions, ToastState, ToastTone } from './types'

export const DEFAULT_TOAST_DURATION = 5000
/** Oldest toasts are dropped beyond this, so a burst can't fill the screen. */
export const MAX_TOASTS = 4

let nextId = 0

export const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  show: (tone, title, { message, duration = DEFAULT_TOAST_DURATION } = {}) => {
    const id = `toast-${++nextId}`
    set(({ toasts }) => ({
      toasts: [...toasts, { id, tone, title, message, duration }].slice(-MAX_TOASTS),
    }))
    return id
  },
  dismiss: (id) => set(({ toasts }) => ({ toasts: toasts.filter((item) => item.id !== id) })),
  clear: () => set({ toasts: [] }),
}))

const showTone =
  (tone: ToastTone) => (title: string, message?: string, options?: Omit<ToastOptions, 'message'>) =>
    useToastStore.getState().show(tone, title, { ...options, message })

/** Shortcuts for raising a toast from anywhere. Each returns the toast id. */
export const toast = {
  success: showTone('success'),
  danger: showTone('danger'),
  warning: showTone('warning'),
  info: showTone('info'),
  dismiss: (id: string) => useToastStore.getState().dismiss(id),
}
