/**
 * Header shown above every signed-in page: the module title on the left, and
 * notifications, the theme toggle and the account menu on the right.
 * Inside a module, pass `breadcrumbs`: they show above the title, and the last
 * breadcrumb is the current page.
 *
 * Responds to the width it is given: the account name shows from the container's
 * lg width up.
 *
 * @example
 * ```tsx
 * import AppHeader from '@/components/AppHeader'
 *
 * export default function Shell() {
 *   return (
 *     <AppHeader
 *       title="Oracle EBS Report Automation"
 *       breadcrumbs={[{ label: 'Automations', to: '/automations' }, { label: 'Details' }]}
 *       userName="Mara Chen"
 *       userRole="Business Manager"
 *       themeMode="light"
 *       onThemeToggle={toggleTheme}
 *       onSignOut={signOut}
 *     />
 *   )
 * }
 * ```
 */

import clsx from 'clsx'
import { Bell, Moon, Sun } from 'lucide-react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import Breadcrumbs, { type BreadcrumbItem } from '@/components/Breadcrumbs'
import { Heading3 } from '@/components/Typography'
import { appHeaderStrings as strings } from '@/constants/strings'
import type { ThemeMode } from '@/utils/applyTheme'
import UserMenu from './UserMenu'
import styles from './AppHeader.module.scss'

const ICON_SIZE = 18

/**
 * Define the props available for the AppHeader component.
 * Accepts the native <header> props (inert, ref, ...) other than `title`.
 */
export interface AppHeaderProps extends Omit<ComponentPropsWithRef<'header'>, 'title'> {
  /** Module or page name. */
  title: string
  /** Trail to the current page. Leave empty on a module's top-level page. */
  breadcrumbs?: readonly BreadcrumbItem[]
  /** Shown before the title, e.g. the button that opens the navigation drawer. */
  leading?: ReactNode
  userName: string
  /** Shown on the account button in place of the name. */
  userRole?: string
  themeMode: ThemeMode
  hasUnreadNotifications?: boolean
  onThemeToggle: () => void
  onNotificationsClick?: () => void
  onSignOut: () => void
}

export default function AppHeader({
  title,
  breadcrumbs = [],
  leading,
  userName,
  userRole,
  themeMode,
  hasUnreadNotifications,
  onThemeToggle,
  onNotificationsClick,
  onSignOut,
  className,
  ...headerProps
}: AppHeaderProps) {
  return (
    <header className={clsx(styles.header, className)} {...headerProps}>
      <div className={styles.bar}>
        {leading}

        <div className={styles.heading}>
          <Breadcrumbs items={breadcrumbs} />
          <Heading3 as="h1" truncate>
            {title}
          </Heading3>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            aria-label={
              hasUnreadNotifications ? strings.unreadNotifications : strings.notifications
            }
            onClick={onNotificationsClick}
          >
            <Bell size={ICON_SIZE} aria-hidden="true" />
            {hasUnreadNotifications && <span className={styles.unreadDot} />}
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label={themeMode === 'light' ? strings.switchToDark : strings.switchToLight}
            onClick={onThemeToggle}
          >
            {themeMode === 'light' ? (
              <Sun size={ICON_SIZE} aria-hidden="true" />
            ) : (
              <Moon size={ICON_SIZE} aria-hidden="true" />
            )}
          </button>
          <UserMenu name={userName} role={userRole} onSignOut={onSignOut} />
        </div>
      </div>
    </header>
  )
}
