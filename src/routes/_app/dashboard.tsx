import { createFileRoute } from '@tanstack/react-router'
import { requireModule } from '@/app/requireModule'
import DashboardPage from '@/features/dashboard/pages/DashboardPage'

export const Route = createFileRoute('/_app/dashboard')({
  beforeLoad: requireModule('overview'),
  staticData: { header: { title: 'Overview' } },
  component: DashboardPage,
})
