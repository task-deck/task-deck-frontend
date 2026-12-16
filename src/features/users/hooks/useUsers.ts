/**
 * Loads one page of the users directory from GET /users (server-side role /
 * status filters and pagination) and runs row actions on its users (resend
 * invite, activate, deactivate, reset access), with a toast for each outcome.
 *
 * - Changing the query cancels the request in flight, so a slow old page can't
 *   overwrite a newer one.
 * - While the next page loads, the current rows stay on screen (`isRefreshing`)
 *   instead of flashing a loading state; `loadState` is 'loading' only before
 *   the first page arrives.
 * - Updates replace only the changed user object, so memoized DataTable rows for
 *   everyone else skip re-rendering. `pendingIds` holds the users with a
 *   request in flight, so their buttons can be disabled.
 *
 */

import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '@/api/client'
import { usersStrings as strings } from '@/constants/strings'
import { toast } from '@/store/toast'
import * as usersApi from '../api/usersApi'
import type { UserAction, UsersPage, UsersQuery, WorkspaceUser } from '../types'

export type UsersLoadState = 'loading' | 'error' | 'ready'

const actionRequests: Record<UserAction, (user: WorkspaceUser) => Promise<WorkspaceUser>> = {
  resend: usersApi.resendInvite,
  activate: usersApi.activateUser,
  deactivate: usersApi.deactivateUser,
  resetAccess: usersApi.resetUserAccess,
}

interface ActionToast {
  title: string
  message: (email: string) => string
}

const reinvitedToast: ActionToast = {
  title: strings.toasts.reinvited,
  message: strings.toasts.reinvitedMessage,
}

const actionToasts: Record<UserAction, ActionToast> = {
  resend: { title: strings.toasts.resent, message: strings.toasts.resentMessage },
  activate: { title: strings.toasts.activated, message: strings.toasts.activatedMessage },
  deactivate: { title: strings.toasts.deactivated, message: strings.toasts.deactivatedMessage },
  resetAccess: { title: strings.toasts.reset, message: strings.toasts.resetMessage },
}

/** Activating a user who never accepted their invitation returns them as invited, with a fresh email. */
const toastFor = (action: UserAction, updated: WorkspaceUser) =>
  action === 'activate' && updated.status === 'invited' ? reinvitedToast : actionToasts[action]

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError && error.message ? error.message : fallback

/** Identifies one request; a response is only applied while its key is current. */
const queryKey = ({ page, pageSize, role, status }: UsersQuery, reloadToken: number) =>
  `${page}|${pageSize}|${role}|${status}|${reloadToken}`

const EMPTY_USERS: readonly WorkspaceUser[] = []

/** Action errors that mean the row on screen no longer matches the server. */
const STALE_ROW_STATUSES = new Set([400, 404])

export function useUsers(query: UsersQuery) {
  const { page, pageSize, role, status } = query
  const [reloadToken, setReloadToken] = useState(0)
  const key = queryKey(query, reloadToken)

  /** Last page that loaded, tagged with the request it answered. Kept while the next loads. */
  const [loaded, setLoaded] = useState<{ key: string; data: UsersPage } | null>(null)
  const [failed, setFailed] = useState<{ key: string; message: string } | null>(null)
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(() => new Set())

  useEffect(() => {
    const controller = new AbortController()
    const requestKey = queryKey({ page, pageSize, role, status }, reloadToken)
    usersApi.listUsers({ page, pageSize, role, status }, controller.signal).then(
      (data) => setLoaded({ key: requestKey, data }),
      (error: unknown) => {
        if (controller.signal.aborted) return
        setFailed({ key: requestKey, message: errorMessage(error, strings.loadError.description) })
      },
    )
    return () => controller.abort()
  }, [page, pageSize, role, status, reloadToken])

  const hasError = failed?.key === key
  const isCurrent = loaded?.key === key
  const loadState: UsersLoadState = hasError ? 'error' : loaded ? 'ready' : 'loading'

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  /** Applies a change to the users on screen, keeping every other row's identity. */
  const updateUsers = (update: (users: WorkspaceUser[], data: UsersPage) => Partial<UsersPage>) =>
    setLoaded((current) =>
      current
        ? { ...current, data: { ...current.data, ...update(current.data.items, current.data) } }
        : current,
    )

  /** Shows a newly invited user at the top (the API lists newest first). */
  const addUser = useCallback((user: WorkspaceUser) => {
    // Like the server would: it lands first on page 1 and pushes that page's last
    // user to page 2. On later pages only the total changes.
    updateUsers((items, data) => ({
      items: data.page === 1 ? [user, ...items].slice(0, data.pageSize) : items,
      total: data.total + 1,
    }))
  }, [])

  const togglePending = (id: string, pending: boolean) =>
    setPendingIds((current) => {
      const next = new Set(current)
      if (pending) next.add(id)
      else next.delete(id)
      return next
    })

  // Stable (no deps), so table columns that call it are built once.
  const runAction = useCallback(
    async (action: UserAction, user: WorkspaceUser) => {
      togglePending(user.id, true)
      try {
        const updated = await actionRequests[action](user)
        updateUsers((items) => ({
          items: items.map((item) => (item.id === updated.id ? updated : item)),
        }))
        const { title, message } = toastFor(action, updated)
        toast.success(title, message(updated.email))
      } catch (error) {
        toast.danger(strings.toasts.failed, errorMessage(error, strings.toasts.failedMessage))
        // 400 / 404: the row is out of date (e.g. accepted, changed or removed
        // elsewhere), so reload the page to show the server's current data.
        if (error instanceof ApiError && STALE_ROW_STATUSES.has(error.status)) reload()
      } finally {
        togglePending(user.id, false)
      }
    },
    [reload],
  )

  return {
    users: loaded?.data.items ?? EMPTY_USERS,
    total: loaded?.data.total ?? 0,
    loadState,
    /** True while a newer page loads behind the rows on screen. */
    isRefreshing: loadState === 'ready' && !isCurrent && !hasError,
    errorMessage: hasError ? failed.message : undefined,
    pendingIds,
    reload,
    addUser,
    runAction,
  }
}
