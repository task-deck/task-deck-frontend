import { createFileRoute } from '@tanstack/react-router'
import { requireModule } from '@/app/requireModule'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

export const Route = createFileRoute('/_app/health')({
  beforeLoad: requireModule('health'),
  staticData: { header: { title: 'Health' } },
  component: PlaceholderPage,
})
