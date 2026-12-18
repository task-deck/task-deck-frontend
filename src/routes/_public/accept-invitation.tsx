import { createFileRoute } from '@tanstack/react-router'
import { signOut } from '@/app/session'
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
  // An invitation link belongs to the invited person. If someone else is signed
  // in in this browser, sign them out before the page shows, so that after
  // activating, Sign in asks for the new account instead of sending the invitee
  // into the other person's session. Only for a real link (with a token), and
  // never on a hover preload. Runs before render, so the page never shows with
  // the old session.
  beforeLoad: ({ context, search, preload }) => {
    if (!preload && search.token && context.getAuth().user) signOut()
  },
  staticData: { publicHero: invitationHero },
  component: AcceptInvitationPage,
})
