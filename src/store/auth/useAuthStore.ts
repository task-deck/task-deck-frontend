/**
 * Signed-in user and the modules they may open. The router reads it through
 * its context (getAuth) to guard the signed-in routes. Persisted so a page
 * refresh keeps the session. Tokens are httpOnly cookies owned by the API and
 * never pass through here.
 *
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthState, ModuleId } from './types'

const initialState = {
  user: null,
  modules: [] as readonly ModuleId[],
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
      version: 1,
      migrate: () => initialState,
      partialize: ({ user, modules }) => ({ user, modules }),
    },
  ),
)
