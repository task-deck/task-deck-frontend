/**
 * Signed-in user and the modules they may open. The router reads it through
 * its context (getAuth) to guard the signed-in routes. Persisted so a page
 * refresh renders straight away; GET /auth/me then refreshes it once per page
 * load (src/app/session.ts). Tokens are httpOnly cookies owned by the API and
 * never pass through here.
 *
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppModule, AuthState } from './types'

const initialState = {
  user: null,
  modules: [] as readonly AppModule[],
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...initialState,
      setSession: ({ user, modules }) => set({ user, modules }),
      logout: () => set(initialState),
    }),
    {
      name: 'auth',
      // Bump when the persisted shape changes; older sessions are dropped and the user signs in again.
      // v2: modules are { id, label, path, icon } objects from the API, not ids.
      version: 2,
      migrate: () => initialState,
      partialize: ({ user, modules }) => ({ user, modules }),
    },
  ),
)
