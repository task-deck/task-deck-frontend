/**
 * Main navigation of the signed-in pages: the brand, the links, the workspace and
 * the signed-in user. From breakpoints.lg up it is a sticky column; below it, a
 * drawer that the parent opens with `open`. Escape, the overlay, the close button
 * or a link call `onClose`. Long names are cut off with an ellipsis.
 *
 * @example
 * ```tsx
 * import LeftNav from '@/components/LeftNav'
 * import { Clock, LayoutGrid } from 'lucide-react'
 *
 * const items = [
 *   { to: '/overview', label: 'Overview', icon: LayoutGrid },
 *   { to: '/history', label: 'Run History', icon: Clock },
 * ]
 *
 * export default function Shell() {
 *   const [open, setOpen] = useState(false)
 *   const close = useCallback(() => setOpen(false), [])
 *   return (
 *     <LeftNav
 *       items={items}
 *       workspaceName="Acme Manufacturing"
 *       userName="Morgan Chen"
 *       userRole="Business Manager"
 *       open={open}
 *       onClose={close}
 *     />
 *   )
 * }
 * ```
 */

import { Link, type LinkProps } from '@tanstack/react-router'
import clsx from 'clsx'
import { Activity, X, type LucideIcon } from 'lucide-react'
import { memo, useEffect, useRef } from 'react'
import Avatar from '@/components/Avatar'
import { BrandName, ControlText, Tag } from '@/components/Typography'
import { brand, leftNavStrings as strings } from '@/constants/strings'
import styles from './LeftNav.module.scss'

const ICON_SIZE = 16

export interface NavItem {
  /** App path, e.g. "/users". A plain string: nav paths come from the backend's modules. */
  to: string
  label: string
  /** Lucide icon shown before the label. */
  icon: LucideIcon
}

/**
 * Define the props available for the LeftNav component.
 * Keep `items` and `onClose` stable (module constant, useCallback) so memo can skip
 * re-renders; active links update on their own.
 */
interface LeftNavProps {
  items: readonly NavItem[]
  workspaceName: string
  userName: string
  userRole?: string
  /** Show the drawer. Has no effect from breakpoints.lg up, where the nav is always visible. */
  open?: boolean
  onClose?: () => void
  /** Id of the <aside>, for the aria-controls of the button that opens the drawer. */
  id?: string
  className?: string
}

function LeftNav({
  items,
  workspaceName,
  userName,
  userRole,
  open = false,
  onClose,
  id,
  className,
}: LeftNavProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  // Move focus into the drawer when it opens and let Escape close it.
  useEffect(() => {
    if (!open) return
    closeButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  return (
    <>
      <div
        className={clsx(styles.overlay, open && styles.overlayVisible)}
        aria-hidden="true"
        onClick={onClose}
      />

      <aside id={id} className={clsx(styles.nav, open && styles.navOpen, className)}>
        <div className={styles.brand}>
          <span className={styles.logo}>
            <Activity size={18} aria-hidden="true" />
          </span>
          <div className={styles.brandText}>
            <BrandName>{brand.name}</BrandName>
            <Tag className={styles.muted}>{brand.tagline}</Tag>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeButton}
            aria-label={strings.close}
            onClick={onClose}
          >
            <X size={ICON_SIZE} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label={strings.label} className={styles.links}>
          <ul className={styles.list}>
            {items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link
                  // Backend paths aren't in the typed route tree; the _app catch-all route serves them.
                  to={to as LinkProps['to']}
                  className={styles.link}
                  activeProps={{ className: styles.linkActive }}
                  onClick={onClose}
                >
                  <Icon size={ICON_SIZE} aria-hidden="true" />
                  <span className={styles.linkLabel}>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.footer}>
          <div className={styles.footerRow}>
            <Tag className={styles.muted}>{strings.workspace}</Tag>
            <ControlText truncate className={styles.strong}>
              {workspaceName}
            </ControlText>
          </div>
          <div className={clsx(styles.footerRow, styles.user)}>
            <Avatar name={userName} className={styles.avatar} />
            <div className={styles.userText}>
              <ControlText truncate className={styles.strong}>
                {userName}
              </ControlText>
              {userRole && (
                <Tag truncate className={styles.muted}>
                  {userRole}
                </Tag>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

export default memo(LeftNav)
