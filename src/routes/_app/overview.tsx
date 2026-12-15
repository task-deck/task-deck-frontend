import { createFileRoute } from '@tanstack/react-router'
import DashboardPage from '@/features/dashboard/pages/DashboardPage'

// Access and the header title come from the backend's "overview" module (see ./route.tsx).
export const Route = createFileRoute('/_app/overview')({
  component: DashboardPage,
})
