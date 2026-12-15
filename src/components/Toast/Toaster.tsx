/**
 * Renders the app's toast notifications from the toast store. Mount it once,
 * near the root (see src/routes/__root.tsx), then raise toasts from anywhere.
 * Toasts stack bottom-right on wide screens and span the bottom edge on phones.
 *
 * @example
 * ```tsx
 * import { toast } from '@/store/toast'
 *
 * toast.success('Invitation sent', `${email} was invited.`)
 * ```
 */

import { useToastStore } from '@/store/toast'
import { toastStrings as strings } from '@/constants/strings'
import Toast from './Toast'
import styles from './Toast.module.scss'

export default function Toaster() {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  return (
    <section aria-label={strings.region} className={styles.region}>
      {toasts.map((item) => (
        <Toast key={item.id} toast={item} onDismiss={dismiss} />
      ))}
    </section>
  )
}
