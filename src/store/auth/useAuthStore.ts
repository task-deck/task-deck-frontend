/**
 * Signed-in user. The router reads it through its context (getAuth) to guard
 * the signed-in routes. Persisted so a page refresh keeps the session.
 * TODO: replace the demo login with the real auth API (token, refresh, expiry).
 *
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthState } from './types'

const initialState = {
  user: null,
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...initialState,
      login: (user) => set({ user }),
      logout: () => set(initialState),
    }),
    { name: 'auth', partialize: ({ user }) => ({ user }) },
  ),
)
