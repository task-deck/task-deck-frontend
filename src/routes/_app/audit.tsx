import { createFileRoute } from '@tanstack/react-router'
import AuditPage from '@/features/audit/pages/AuditPage'

// Access and the header title come from the backend's "audit" module (see ./route.tsx).
export const Route = createFileRoute('/_app/audit')({
  component: AuditPage,
})
