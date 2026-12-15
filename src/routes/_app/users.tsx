import { createFileRoute } from '@tanstack/react-router'
import UsersPage from '@/features/users/pages/UsersPage'

// Access and the header title come from the backend's "users" module (see ./route.tsx).
export const Route = createFileRoute('/_app/users')({
  component: UsersPage,
})
