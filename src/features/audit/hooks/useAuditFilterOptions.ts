/**
 * Options for the Activity type and Outcome dropdowns, from GET /audit/filters.
 *
 * - Fetched once per session and cached: leaving the Activity page and coming
 *   back makes no new request. Callers at the same time share one request.
 * - Until it answers (or if it fails) each dropdown offers only "All", so the
 *   table and search never wait on it. After a failure the next mount retries.
 * - Cleared on sign-out, so the next user never sees the previous user's options.
 *
 */

import { useEffect } from 'react'
import { create } from 'zustand'
import { useAuthStore } from '@/store/auth'
import { getAuditFilters } from '../api/auditApi'
import { fallbackFilterOptions } from '../auditOptions'
import type { AuditFilterOptions } from '../types'

type Status = 'idle' | 'loading' | 'ready' | 'error'

interface AuditFilterOptionsState {
  options: AuditFilterOptions
  status: Status
  /** Fetches unless loaded or already loading. */
  load: () => void
}

/** Bumped on reset, so a response for a signed-out session is dropped. */
let generation = 0

export const useAuditFilterOptionsStore = create<AuditFilterOptionsState>()((set, get) => ({
  options: fallbackFilterOptions,
  status: 'idle',
  load: () => {
    const { status } = get()
    if (status === 'loading' || status === 'ready') return
    const requestGeneration = generation
    set({ status: 'loading' })
    getAuditFilters().then(
      (options) => {
        if (requestGeneration === generation) set({ options, status: 'ready' })
      },
      () => {
        // Keep the "All" fallbacks; the page stays usable without the filters.
        if (requestGeneration === generation) set({ status: 'error' })
      },
    )
  },
}))

// Forget the options when the user signs out (or the session expires).
useAuthStore.subscribe((state, previous) => {
  if (previous.user && !state.user) {
    generation += 1
    useAuditFilterOptionsStore.setState({ options: fallbackFilterOptions, status: 'idle' })
  }
})

/** Filter options, loading them on first use. Arrays keep their identity once loaded. */
export function useAuditFilterOptions(): AuditFilterOptions {
  const options = useAuditFilterOptionsStore((state) => state.options)
  const load = useAuditFilterOptionsStore((state) => state.load)

  useEffect(() => {
    load()
  }, [load])

  return options
}
