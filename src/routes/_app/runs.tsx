import { createFileRoute } from '@tanstack/react-router'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

export const Route = createFileRoute('/_app/runs')({
  staticData: { header: { title: 'Run History' } },
  component: PlaceholderPage,
})
