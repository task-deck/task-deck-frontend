/**
 * The roles an admin may assign, from GET /users/roles, shared by the role
 * filter and the Invite user dropdown.
 *
 * - Fetched once per session and cached: opening the modal again, or moving
 *   between pages, makes no new request. Callers at the same time share one request.
 * - The Users page starts the fetch on mount, so the list is usually ready
 *   before the modal opens.
 * - After a failure, `retry` (or the next mount) tries again.
 * - Cleared on sign-out, so another user never sees the previous user's roles.
 *
 */

import { useEffect } from 'react'
import { create } from 'zustand'
import { ApiError } from '@/api/client'
import { usersStrings as strings } from '@/constants/strings'
import { useAuthStore } from '@/store/auth'
import { listRoles } from '../api/usersApi'
import type { RoleOption } from '../types'

export type RoleOptionsStatus = 'idle' | 'loading' | 'ready' | 'error'

interface RoleOptionsState {
  roles: readonly RoleOption[]
  status: RoleOptionsStatus
  error?: string
  /** Fetches unless loaded or already loading. */
  load: () => void
}

const initialState = {
  roles: [] as readonly RoleOption[],
  status: 'idle' as const,
  error: undefined,
}

/** Bumped on reset, so a response for a signed-out session is dropped. */
let generation = 0

export const useRoleOptionsStore = create<RoleOptionsState>()((set, get) => ({
  ...initialState,
  load: () => {
    const { status } = get()
    if (status === 'loading' || status === 'ready') return
    const requestGeneration = generation
    set({ status: 'loading', error: undefined })
    listRoles().then(
      (roles) => {
        if (requestGeneration === generation) set({ roles, status: 'ready' })
      },
      (error: unknown) => {
        if (requestGeneration !== generation) return
        set({
          status: 'error',
          error:
            error instanceof ApiError && error.message ? error.message : strings.invite.rolesError,
        })
      },
    )
  },
}))

// Forget the roles when the user signs out (or the session expires).
useAuthStore.subscribe((state, previous) => {
  if (previous.user && !state.user) {
    generation += 1
    useRoleOptionsStore.setState(initialState)
  }
})

/** Role options, loading them on first use. `roles` keeps its identity once loaded. */
export function useRoleOptions() {
  const roles = useRoleOptionsStore((state) => state.roles)
  const status = useRoleOptionsStore((state) => state.status)
  const error = useRoleOptionsStore((state) => state.error)
  const load = useRoleOptionsStore((state) => state.load)

  useEffect(() => {
    load()
  }, [load])

  return { roles, status, error, retry: load }
}
