import { createFileRoute } from '@tanstack/react-router'
import { requireModule } from '@/app/requireModule'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

export const Route = createFileRoute('/_app/automations')({
  beforeLoad: requireModule('automations'),
  staticData: { header: { title: 'Automations' } },
  component: PlaceholderPage,
})
