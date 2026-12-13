import { createFileRoute } from '@tanstack/react-router'
import { requireModule } from '@/app/requireModule'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

export const Route = createFileRoute('/_app/status')({
  beforeLoad: requireModule('status'),
  staticData: { header: { title: 'Service status' } },
  component: PlaceholderPage,
})
