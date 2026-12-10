import { createFileRoute, redirect } from '@tanstack/react-router'
import AppShell from '@/layouts/AppShell'

// Pathless layout for signed-in pages: guards every child route and renders the shell.
export const Route = createFileRoute('/_app')({
  beforeLoad: ({ context, location }) => {
    if (!context.getAuth().user) {
      throw redirect({ to: '/login', search: { redirect: location.href }, replace: true })
    }
  },
  component: AppShell,
})
