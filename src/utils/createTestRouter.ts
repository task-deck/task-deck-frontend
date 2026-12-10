/**
 * Router for tests and stories of components that use Link. It renders only
 * `component`, at "/", without touching the browser URL.
 *
 */

import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  type RouteComponent,
} from '@tanstack/react-router'

export const createTestRouter = (component: RouteComponent) =>
  createRouter({
    routeTree: createRootRoute({ component }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
