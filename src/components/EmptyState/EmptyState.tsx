/**
 * Placeholder shown when there is nothing to display: an icon, a title, an
 * optional description and an optional action (e.g. a "Clear filters" button).
 * Use it in tables, lists, panels and whole pages.
 *
 * @example
 * ```tsx
 * import EmptyState from '@/components/EmptyState'
 * import { SearchX } from 'lucide-react'
 *
 * export default function NoRuns() {
 *   return (
 *     <EmptyState
 *       icon={SearchX}
 *       title="No runs found"
 *       description="Try a different search or clear the filters."
 *     />
 *   )
 * }
 * ```
 */

import clsx from 'clsx'
import { Inbox, type LucideIcon } from 'lucide-react'
import { memo, type ReactNode } from 'react'
import { Body, Heading5 } from '@/components/Typography'
import styles from './EmptyState.module.scss'

/**
 * Define the props available for the EmptyState component.
 */
interface EmptyStateProps {
  title: string
  description?: ReactNode
  /** Lucide icon shown above the title. */
  icon?: LucideIcon
  /** Call to action rendered below the description. */
  action?: ReactNode
  /** `compact` for tables and small panels, `default` for full sections or pages. */
  size?: 'compact' | 'default'
  className?: string
}

function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
  size = 'default',
  className,
}: EmptyStateProps) {
  return (
    <div role="status" className={clsx(styles.emptyState, styles[size], className)}>
      <span className={styles.icon} aria-hidden="true">
        <Icon size={size === 'compact' ? 20 : 26} strokeWidth={1.75} />
      </span>
      <Heading5 as="p" color="default">
        {title}
      </Heading5>
      {description && (
        <Body as="div" color="muted" className={styles.description}>
          {description}
        </Body>
      )}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}

export default memo(EmptyState)
