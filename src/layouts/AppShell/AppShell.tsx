/**
 * Layout for signed-in pages: the LeftNav, the AppHeader and the page content.
 * The header's title and breadcrumbs come from the active route.
 * From breakpoints.lg up the nav is always visible; below it, a button in the
 * header opens it as a drawer. While the drawer is open, the page behind it is inert.
 *
 */

import { Outlet, useNavigate } from '@tanstack/react-router'
import { Menu } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import AppHeader from '@/components/AppHeader'
import LeftNav from '@/components/LeftNav'
import { workspace } from '@/constants/strings'
import { logout as logoutRequest } from '@/features/auth/api/authApi'
import { useBreakpointUp } from '@/hooks/useMediaQuery'
import { useAuthStore } from '@/store/auth'
import { useThemeStore } from '@/store/theme'
import { getNavItems } from './navItems'
import { useRouteHeader } from './useRouteHeader'
import styles from './AppShell.module.scss'

const ICON_SIZE = 16

export default function AppShell() {
  const navigate = useNavigate()
  const userName = useAuthStore((state) => state.user?.displayName) ?? ''
  const userRole = useAuthStore((state) => state.user?.roleLabel)
  const modules = useAuthStore((state) => state.modules)
  const logout = useAuthStore((state) => state.logout)
  // Memoised so LeftNav's memo can skip re-renders.
  const navItems = useMemo(() => getNavItems(modules), [modules])
  const themeMode = useThemeStore((state) => state.mode)
  const toggleThemeMode = useThemeStore((state) => state.toggleMode)
  const { title, breadcrumbs } = useRouteHeader()
  const isDesktop = useBreakpointUp('lg')
  const [navOpen, setNavOpen] = useState(false)
  const drawerOpen = navOpen && !isDesktop

  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const closeDrawer = useCallback(() => {
    // The header must stop being inert first, or the button can't take focus.
    flushSync(() => setNavOpen(false))
    menuButtonRef.current?.focus()
  }, [])

  // Sign out right away: the API call revokes the refresh token and clears the cookies
  // in the background. If it fails the local session is gone anyway, and the API
  // still rejects the refresh token once it expires.
  const handleLogout = () => {
    logoutRequest().catch(() => {})
    logout()
    navigate({ to: '/login' })
  }

  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skipLink}>
        Skip to content
      </a>

      <LeftNav
        id="app-nav"
        items={navItems}
        workspaceName={workspace.name}
        userName={userName}
        userRole={userRole}
        open={drawerOpen}
        onClose={closeDrawer}
      />

      <div className={styles.content}>
        <AppHeader
          inert={drawerOpen}
          title={title}
          breadcrumbs={breadcrumbs}
          userName={userName}
          userRole={userRole}
          themeMode={themeMode}
          onThemeToggle={toggleThemeMode}
          onSignOut={handleLogout}
          leading={
            <button
              ref={menuButtonRef}
              type="button"
              className={styles.menuButton}
              aria-label="Open navigation"
              aria-expanded={drawerOpen}
              aria-controls="app-nav"
              onClick={() => setNavOpen(true)}
            >
              <Menu size={ICON_SIZE} aria-hidden="true" />
            </button>
          }
        />

        <main id="main" tabIndex={-1} className={styles.main} inert={drawerOpen}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
