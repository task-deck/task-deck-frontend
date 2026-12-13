import { createFileRoute } from '@tanstack/react-router'
import { requireModule } from '@/app/requireModule'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

export const Route = createFileRoute('/_app/schedules')({
  beforeLoad: requireModule('schedules'),
  staticData: { header: { title: 'Schedules' } },
  component: PlaceholderPage,
})
