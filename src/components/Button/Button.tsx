/**
 * Action button with a `primary` (filled accent) and `secondary` (outlined) look.
 * Accepts every native <button> prop (onClick, disabled, type, form, ref, ...)
 * and defaults to type="button" so it never submits a form by accident.
 * Optional Lucide icons go on either side of the label; `loading` swaps the
 * start icon for a spinner and blocks clicks until it is cleared.
 *
 * @example
 * ```tsx
 * import Button from '@/components/Button'
 * import { ArrowRight, Save } from 'lucide-react'
 *
 * export default function Actions({ saving }: { saving: boolean }) {
 *   return (
 *     <>
 *       <Button type="submit" startIcon={Save} loading={saving}>
 *         Save preferences
 *       </Button>
 *       <Button variant="secondary" endIcon={ArrowRight}>
 *         Forgot password
 *       </Button>
 *     </>
 *   )
 * }
 * ```
 */

import clsx from 'clsx'
import { LoaderCircle, type LucideIcon } from 'lucide-react'
import { memo, type ComponentPropsWithRef } from 'react'
import styles from './Button.module.scss'

const ICON_SIZE = 14

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'

/**
 * Define the props available for the Button component.
 */
export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  /** `primary` for the main action, `secondary` for supporting actions, `ghost` for text-only actions (e.g. table rows). */
  variant?: ButtonVariant
  /** Stretch to the full width of the container. */
  fullWidth?: boolean
  /** Lucide icon shown before the label. */
  startIcon?: LucideIcon
  /** Lucide icon shown after the label. */
  endIcon?: LucideIcon
  /** Show a spinner in place of the start icon and disable the button. */
  loading?: boolean
}

function Button({
  variant = 'primary',
  fullWidth,
  startIcon: StartIcon,
  endIcon: EndIcon,
  loading,
  disabled,
  type = 'button',
  className,
  children,
  ...buttonProps
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(
        styles.button,
        styles[variant],
        fullWidth && styles.fullWidth,
        loading && styles.loading,
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...buttonProps}
    >
      {loading ? (
        <LoaderCircle className={styles.spinner} size={ICON_SIZE} aria-hidden="true" />
      ) : (
        StartIcon && <StartIcon size={ICON_SIZE} aria-hidden="true" />
      )}
      {children}
      {EndIcon && <EndIcon size={ICON_SIZE} aria-hidden="true" />}
    </button>
  )
}

export default memo(Button)
