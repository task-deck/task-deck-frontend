/**
 * Small square marker plus a bold label in a status color, for statuses in
 * tables, cards and detail views (Active, Invited, Failed, ...).
 * The label carries the meaning, so it never relies on color alone.
 *
 * @example
 * ```tsx
 * import StatusIndicator from '@/components/StatusIndicator'
 *
 * export default function UserStatus() {
 *   return <StatusIndicator tone="success" label="Active" />
 * }
 * ```
 */

import clsx from 'clsx'
import { memo } from 'react'
import styles from './StatusIndicator.module.scss'

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

/**
 * Define the props available for the StatusIndicator component.
 */
interface StatusIndicatorProps {
  label: string
  tone?: StatusTone
  className?: string
}

function StatusIndicator({ label, tone = 'neutral', className }: StatusIndicatorProps) {
  return <span className={clsx(styles.status, styles[tone], className)}>{label}</span>
}

export default memo(StatusIndicator)
