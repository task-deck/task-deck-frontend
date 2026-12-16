/**
 * The application router. Routes live in src/routes (one file per URL); the
 * route tree is generated into src/routeTree.gen.ts by the Vite plugin.
 * Everything a route guard or loader needs comes in through `context`.
 *
 */

import { createRouter } from '@tanstack/react-router'
import { setSessionExpiredHandler } from '@/api/client'
import type { PublicHero } from '@/constants/strings'
import type { RouteHeaderOption } from '@/layouts/AppShell/useRouteHeader'
import { routeTree } from '@/routeTree.gen'
import { useAuthStore } from '@/store/auth'

export interface RouterContext {
  /** Reads the auth store at navigation time, so guards always see the latest user. */
  getAuth: typeof useAuthStore.getState
}

export const router = createRouter({
  routeTree,
  context: { getAuth: useAuthStore.getState },
  // Start loading a route's code when its link is hovered or focused.
  defaultPreload: 'intent',
  scrollRestoration: true,
})

// The auth cookies could not be refreshed: sign out and send the user to login,
// remembering the page they were on.
setSessionExpiredHandler(() => {
  const { user, logout } = useAuthStore.getState()
  if (!user) return
  logout()
  router.navigate({
    to: '/login',
    search: { redirect: router.state.location.href },
    replace: true,
  })
})

// Registers the router type so Link, useNavigate, useSearch, ... are type-checked.
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }

  interface StaticDataRouteOption {
    /** Title and breadcrumbs shown in the AppHeader while this route is active. */
    header?: RouteHeaderOption
    /** Hero panel content on a signed-out page (PublicLayout); defaults to the sign-in hero. */
    publicHero?: PublicHero
  }
}
