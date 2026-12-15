import { createFileRoute, notFound } from '@tanstack/react-router'
import { findModuleForPath, normalizePath } from '@/app/modules'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

/**
 * Catch-all for granted modules that have no page yet: a module the backend adds
 * shows up in the nav and opens a "Coming soon" page, with no frontend change.
 * Build the real page by adding a route file at the module's path (e.g. users.tsx);
 * it takes over from this one. Anything else (wrong sub-path, unknown URL) is not found.
 */
export const Route = createFileRoute('/_app/$')({
  beforeLoad: ({ context, location }) => {
    const module = findModuleForPath(location.pathname, context.getAuth().modules)
    if (!module || module.path !== normalizePath(location.pathname)) throw notFound()
  },
  component: PlaceholderPage,
})
