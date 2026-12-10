import { createFileRoute } from '@tanstack/react-router'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

export const Route = createFileRoute('/_app/reports')({
  staticData: { header: { title: 'Reports & Results' } },
  component: PlaceholderPage,
})
