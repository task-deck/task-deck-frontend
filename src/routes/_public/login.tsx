import { createFileRoute, redirect } from '@tanstack/react-router'
import LoginPage from '@/features/auth/pages/LoginPage'
import { getSafeRedirect } from '@/utils/getSafeRedirect'

export interface LoginSearch {
  /** Where to go after signing in; set by the _app guard. */
  redirect?: string
}

export const Route = createFileRoute('/_public/login')({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  beforeLoad: ({ context, search }) => {
    if (context.getAuth().user) {
      throw redirect({ href: getSafeRedirect(search.redirect), replace: true })
    }
  },
  component: LoginPage,
})
