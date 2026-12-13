import { createFileRoute } from '@tanstack/react-router'
import { requireModule } from '@/app/requireModule'
import PlaceholderPage from '@/features/placeholder/pages/PlaceholderPage'

export const Route = createFileRoute('/_app/account')({
  beforeLoad: requireModule('account'),
  staticData: { header: { title: 'Account' } },
  component: PlaceholderPage,
})
