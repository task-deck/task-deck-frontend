import { createFileRoute } from '@tanstack/react-router'
import { invitationHero } from '@/constants/strings'
import AcceptInvitationPage from '@/features/auth/pages/AcceptInvitationPage'

export interface AcceptInvitationSearch {
  /** One-time token from the invitation email's link. */
  token?: string
}

// Opened from the invitation email. Signed-out layout (no app shell, no nav) and
// no session guard: whoever holds the link sets the password; the page's only
// way on is Sign in.
export const Route = createFileRoute('/_public/accept-invitation')({
  validateSearch: (search: Record<string, unknown>): AcceptInvitationSearch => ({
    token: typeof search.token === 'string' && search.token ? search.token : undefined,
  }),
  staticData: { publicHero: invitationHero },
  component: AcceptInvitationPage,
})
