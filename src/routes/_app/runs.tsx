import { createFileRoute } from '@tanstack/react-router'
import { requireModule } from '@/app/requireModule'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

export const Route = createFileRoute('/_app/runs')({
  beforeLoad: requireModule('history'),
  staticData: { header: { title: 'Run History' } },
  component: PlaceholderPage,
})
