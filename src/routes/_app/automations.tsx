import { createFileRoute } from '@tanstack/react-router'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

export const Route = createFileRoute('/_app/automations')({
  staticData: { header: { title: 'Automations' } },
  component: PlaceholderPage,
})
