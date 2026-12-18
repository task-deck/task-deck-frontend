/**
 * Loads one page of activity from GET /audit (server-side search, filters and
 * pagination, newest first).
 *
 * - Stable paging: page 1 is always fetched fresh, and its `as_of` is sent with
 *   every later page, so new entries don't push rows between pages while the
 *   admin pages through. Going back to page 1 (or changing a filter, which
 *   resets to page 1) picks up new activity.
 * - Changing the query cancels the request in flight, so a slow old page can't
 *   overwrite a newer one.
 * - While the next page loads, the current rows stay on screen (`isRefreshing`);
 *   `loadState` is 'loading' only before the first page arrives.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '@/api/client'
import { auditStrings as strings } from '@/constants/strings'
import { listAuditEvents } from '../api/auditApi'
import type { AuditEvent, AuditPage, AuditQuery } from '../types'

export type AuditLoadState = 'loading' | 'error' | 'ready'

type AuditFilters = Omit<AuditQuery, 'asOf'>

const errorMessage = (error: unknown) =>
  error instanceof ApiError && error.message ? error.message : strings.loadError.description

/** Identifies one request; a response is only applied while its key is current. */
const queryKey = ({ page, pageSize, q, category, outcome }: AuditFilters, reloadToken: number) =>
  `${page}|${pageSize}|${q}|${category}|${outcome}|${reloadToken}`

const EMPTY_EVENTS: readonly AuditEvent[] = []

export function useAuditEvents(query: AuditFilters) {
  const { page, pageSize, q, category, outcome } = query
  const [reloadToken, setReloadToken] = useState(0)
  const key = queryKey(query, reloadToken)

  /** `as_of` of the last page 1; a ref, so storing it doesn't trigger a refetch. */
  const snapshotRef = useRef<string | undefined>(undefined)
  const [loaded, setLoaded] = useState<{ key: string; data: AuditPage } | null>(null)
  const [failed, setFailed] = useState<{ key: string; message: string } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    const filters = { page, pageSize, q, category, outcome }
    const requestKey = queryKey(filters, reloadToken)
    const asOf = page > 1 ? snapshotRef.current : undefined

    listAuditEvents({ ...filters, asOf }, controller.signal).then(
      (data) => {
        snapshotRef.current = data.asOf
        setLoaded({ key: requestKey, data })
      },
      (error: unknown) => {
        if (controller.signal.aborted) return
        setFailed({ key: requestKey, message: errorMessage(error) })
      },
    )
    return () => controller.abort()
  }, [page, pageSize, q, category, outcome, reloadToken])

  const hasError = failed?.key === key
  const loadState: AuditLoadState = hasError ? 'error' : loaded ? 'ready' : 'loading'

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  return {
    events: loaded?.data.items ?? EMPTY_EVENTS,
    total: loaded?.data.total ?? 0,
    loadState,
    /** True while a newer page loads behind the rows on screen. */
    isRefreshing: loadState === 'ready' && loaded?.key !== key && !hasError,
    errorMessage: hasError ? failed.message : undefined,
    reload,
  }
}
