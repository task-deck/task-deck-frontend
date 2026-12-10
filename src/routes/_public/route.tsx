import { createFileRoute } from '@tanstack/react-router'
import PublicLayout from '@/layouts/PublicLayout'

// Pathless layout for signed-out pages (login, forgot password, ...).
export const Route = createFileRoute('/_public')({
  component: PublicLayout,
})
