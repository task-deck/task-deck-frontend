/**
 * One toast notification: a title, an optional message and a close button,
 * with a colored edge for its tone. Closes itself after `duration` ms; the timer
 * pauses while it is hovered or focused so it can be read or acted on.
 * Rendered by <Toaster />; raise toasts with `toast.success(...)` from '@/store/toast'.
 *
 */

import clsx from 'clsx'
import { X } from 'lucide-react'
import { memo, useEffect, useState } from 'react'
import { BodySmall } from '@/components/Typography'
import { toastStrings as strings } from '@/constants/strings'
import type { ToastItem } from '@/store/toast'
import styles from './Toast.module.scss'

/**
 * Define the props available for the Toast component.
 */
interface ToastProps {
  toast: ToastItem
  onDismiss: (id: string) => void
}

function Toast({ toast: { id, tone, title, message, duration }, onDismiss }: ToastProps) {
  const [paused, setPaused] = useState(false)

  // Restarts on resume: simpler than tracking remaining time and fine for short toasts.
  useEffect(() => {
    if (!duration || paused) return
    const timer = window.setTimeout(() => onDismiss(id), duration)
    return () => window.clearTimeout(timer)
  }, [id, duration, paused, onDismiss])

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={clsx(styles.toast, styles[tone])}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={styles.content}>
        <p className={styles.title}>{title}</p>
        {message && (
          <BodySmall as="p" color="default" className={styles.message}>
            {message}
          </BodySmall>
        )}
      </div>
      <button
        type="button"
        className={styles.close}
        aria-label={strings.dismiss}
        onClick={() => onDismiss(id)}
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  )
}

export default memo(Toast)
