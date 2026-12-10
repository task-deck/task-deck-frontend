import { createFileRoute, redirect } from '@tanstack/react-router'

// "/" has no page of its own; the _app guard sends signed-out users on to /login.
export const Route = createFileRoute('/')({
  beforeLoad: () => {
    throw redirect({ to: '/dashboard', replace: true })
  },
})
