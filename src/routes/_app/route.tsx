import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { isPathGranted } from '@/app/modules'
import { checkSession, isSessionChecked } from '@/app/session'
import AppShell from '@/layouts/AppShell'

/**
 * Pathless layout for signed-in pages: renders the shell and guards every child.
 * - Signed out → login, remembering the page.
 * - A URL outside the user's modules → not found. Access is by path, from the
 *   backend's module list, so route files need no guard of their own.
 *
 * The first navigation of a page load also refreshes the session from
 * GET /auth/me. It waits for that only when the stored session can't decide
 * (no stored user, or a URL the stored modules don't cover); otherwise the page
 * renders at once and the nav updates when the response arrives.
 */
export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context, location }) => {
    if (!isSessionChecked()) {
      const stored = context.getAuth()
      const pending = checkSession()
      if (!stored.user || !isPathGranted(location.pathname, stored.modules)) await pending
    }

    const { user, modules } = context.getAuth()
    if (!user) {
      throw redirect({ to: '/login', search: { redirect: location.href }, replace: true })
    }
    if (!isPathGranted(location.pathname, modules)) throw notFound()
  },
  component: AppShell,
})
