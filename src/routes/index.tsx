import { createFileRoute, redirect } from '@tanstack/react-router'
import { getHomePath } from '@/layouts/AppShell/navItems'

// "/" has no page of its own: signed-in users go to their first module, others to login.
export const Route = createFileRoute('/')({
  beforeLoad: ({ context }) => {
    const { user, modules } = context.getAuth()
    throw redirect({ href: user ? getHomePath(modules) : '/login', replace: true })
  },
})
