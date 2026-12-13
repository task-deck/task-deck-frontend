import { createFileRoute } from '@tanstack/react-router'
import { requireModule } from '@/app/requireModule'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

export const Route = createFileRoute('/_app/analytics')({
  beforeLoad: requireModule('analytics'),
  staticData: { header: { title: 'Analytics' } },
  component: PlaceholderPage,
})
