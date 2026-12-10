/**
 * The application router. Routes live in src/routes (one file per URL); the
 * route tree is generated into src/routeTree.gen.ts by the Vite plugin.
 * Everything a route guard or loader needs comes in through `context`.
 *
 */

import { createRouter } from '@tanstack/react-router'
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

// Registers the router type so Link, useNavigate, useSearch, ... are type-checked.
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }

  interface StaticDataRouteOption {
    /** Title and breadcrumbs shown in the AppHeader while this route is active. */
    header?: RouteHeaderOption
  }
}
