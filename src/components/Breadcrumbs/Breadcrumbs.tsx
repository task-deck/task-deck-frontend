/**
 * Trail of links to the current page. The last item is the current page, so it
 * is plain text marked with aria-current. Renders nothing when `items` is empty.
 * When space runs out, the current page shortens with an ellipsis.
 *
 * @example
 * ```tsx
 * import Breadcrumbs from '@/components/Breadcrumbs'
 *
 * const trail = [{ label: 'Automations', to: '/automations' }, { label: 'Details' }]
 *
 * export default function Details() {
 *   return <Breadcrumbs items={trail} />
 * }
 * ```
 */

import { Link, type LinkProps } from '@tanstack/react-router'
import { memo } from 'react'
import { Caption } from '@/components/Typography'
import { breadcrumbsStrings as strings } from '@/constants/strings'
import styles from './Breadcrumbs.module.scss'

export interface BreadcrumbItem {
  label: string
  /** Link target. Ignored on the last item, which is the current page. */
  to?: LinkProps['to']
}

/**
 * Define the props available for the Breadcrumbs component.
 * Keep `items` stable (module constant or useMemo) so memo can skip re-renders.
 */
interface BreadcrumbsProps {
  items: readonly BreadcrumbItem[]
  className?: string
}

function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  if (items.length === 0) return null

  return (
    <nav aria-label={strings.label} className={className}>
      <Caption as="ol" color="muted" className={styles.list}>
        {items.map(({ label, to }, index) => {
          const isCurrent = index === items.length - 1
          return (
            <li key={label} className={styles.item}>
              {to && !isCurrent ? (
                <Link to={to} className={styles.link}>
                  {label}
                </Link>
              ) : (
                <span aria-current={isCurrent ? 'page' : undefined}>{label}</span>
              )}
            </li>
          )
        })}
      </Caption>
    </nav>
  )
}

export default memo(Breadcrumbs)
