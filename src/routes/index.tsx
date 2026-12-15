import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { getHomePath } from '@/app/modules'
import { checkSession, isSessionChecked } from '@/app/session'

// "/" has no page of its own: signed-in users go to their first module, others to login.
export const Route = createFileRoute('/')({
  beforeLoad: async ({ context }) => {
    // No stored user: the auth cookie may still be valid, so ask /auth/me first.
    if (!context.getAuth().user && !isSessionChecked()) await checkSession()

    const { user, modules } = context.getAuth()
    if (!user) throw redirect({ to: '/login', replace: true })
    const home = getHomePath(modules)
    // Signed in without any module: nothing to show.
    if (!home) throw notFound()
    throw redirect({ href: home, replace: true })
  },
})
