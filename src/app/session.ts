/**
 * Refreshes the signed-in user and their modules from GET /auth/me, once per
 * page load, so module changes made on the backend (granted, removed, renamed,
 * re-ordered) show up on the next refresh without signing in again.
 *
 * The persisted session lets pages render straight away; route guards only wait
 * for this check when the stored session can't answer (no stored user, or a URL
 * the stored modules don't cover). See src/routes/_app/route.tsx.
 *
 */

import { ApiError } from '@/api/client'
import { getCurrentUser } from '@/features/auth/api/authApi'
import { useAuthStore } from '@/store/auth'

let check: Promise<void> | null = null
let checked = false

/** True once this page load's /auth/me check has finished. */
export const isSessionChecked = (): boolean => checked

/**
 * Starts the check (or returns the one in flight). Never rejects:
 * - 200: the store gets the fresh user and modules.
 * - 401 (the API client already tried a token refresh): signed out.
 * - Network or server error: the stored session is kept, so a flaky connection
 *   doesn't sign anyone out; the API still protects the data.
 */
export const checkSession = (): Promise<void> => {
  check ??= getCurrentUser()
    .then(
      (session) => useAuthStore.getState().setSession(session),
      (error: unknown) => {
        if (error instanceof ApiError && error.status === 401) useAuthStore.getState().logout()
      },
    )
    .finally(() => {
      checked = true
    })
  return check
}

/** Test helper: forget this page load's check so the next guard runs it again. */
export const resetSessionCheck = () => {
  check = null
  checked = false
}
