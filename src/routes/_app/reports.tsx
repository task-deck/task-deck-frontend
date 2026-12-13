import { createFileRoute } from '@tanstack/react-router'
import { requireModule } from '@/app/requireModule'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

export const Route = createFileRoute('/_app/reports')({
  beforeLoad: requireModule('reports'),
  staticData: { header: { title: 'Reports & Results' } },
  component: PlaceholderPage,
})
