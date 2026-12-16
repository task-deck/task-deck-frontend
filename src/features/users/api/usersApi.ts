/**
 * Users directory endpoints (Workflow Admin only).
 *
 * GET /users is live: server-side role / status filters and pagination,
 * newest first. A page past the end returns no items.
 * GET /users/roles is live: the roles an admin may assign, in display order.
 * POST /users/invitations is live: creates the user as "invited" and emails them.
 * POST /users/{id}/resend-invitation is live: emails an invited user again.
 * POST /users/{id}/deactivate is live: ends the user's access, keeps their record.
 * POST /users/{id}/activate is live: restores a deactivated user.
 *
 * TODO(backend): reset access has no endpoint yet. It is mocked below: it waits
 * briefly and returns the user as the API would, without saving anything (a
 * refresh shows the real data). When the endpoint exists, replace the mock body
 * with `apiRequest` and `toUser`; the signature, and so the hook and page, stay the same.
 */

import { apiRequest } from '@/api/client'
import type { InviteUserInput, RoleOption, UsersPage, UsersQuery, WorkspaceUser } from '../types'

interface UserResponse {
  id: string
  username: string
  email: string
  display_name: string | null
  role: string
  role_label: string | null
  status: string
  /** Absent from some responses, e.g. POST /users/{id}/deactivate. */
  invited_at?: string | null
  last_login_at?: string | null
}

interface UsersPageResponse {
  items: UserResponse[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

/** API max for page_size. */
export const MAX_PAGE_SIZE = 100

const toUser = (user: UserResponse): WorkspaceUser => ({
  id: user.id,
  username: user.username,
  name: user.display_name || user.username,
  email: user.email,
  role: user.role,
  roleLabel: user.role_label || user.role,
  status: user.status,
  lastLoginAt: user.last_login_at ?? null,
  invitedAt: user.invited_at ?? null,
})

/** One page of users. Pass `signal` to cancel it when the query changes. */
export const listUsers = async (
  { page, pageSize, role, status }: UsersQuery,
  signal?: AbortSignal,
): Promise<UsersPage> => {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(Math.min(pageSize, MAX_PAGE_SIZE)),
  })
  if (role) params.set('role', role)
  if (status) params.set('status', status)

  const data = await apiRequest<UsersPageResponse>(`/users?${params}`, { signal })
  return {
    items: data.items.map(toUser),
    total: data.total,
    page: data.page,
    pageSize: data.page_size,
    totalPages: data.total_pages,
  }
}

/** Roles an admin may assign (Invite user, role filter), in display order. */
export const listRoles = async (signal?: AbortSignal): Promise<RoleOption[]> => {
  const data = await apiRequest<unknown>('/users/roles', { signal })
  // Skip malformed entries instead of failing the whole dropdown.
  return (Array.isArray(data) ? data : [])
    .filter(
      (item): item is RoleOption =>
        typeof item?.value === 'string' && item.value !== '' && typeof item?.label === 'string',
    )
    .map(({ value, label }) => ({ value, label }))
}

/**
 * Invites a user: the API creates them with status "invited" and sends the
 * accept-invitation email. Returns the created user (201).
 * Errors: 403 not a Workflow Admin, 409 email already registered, 422 invalid input.
 */
export const inviteUser = async ({ email, name, role }: InviteUserInput): Promise<WorkspaceUser> =>
  toUser(
    await apiRequest<UserResponse>('/users/invitations', {
      method: 'POST',
      body: { email: email.trim(), role, display_name: name.trim() || undefined },
    }),
  )

/**
 * Sends the invitation email again to a user who is still invited. Returns the
 * user with a new invited_at.
 * Errors: 400 no longer invited, 403 not a Workflow Admin, 404 user not found.
 */
export const resendInvite = async (user: WorkspaceUser): Promise<WorkspaceUser> =>
  toUser(
    await apiRequest<UserResponse>(`/users/${encodeURIComponent(user.id)}/resend-invitation`, {
      method: 'POST',
    }),
  )

/**
 * Deactivates an active or invited user: their sessions end and any pending
 * invitation or password-reset link stops working. Returns the user with
 * status "deactivated".
 * Errors: 400 already deactivated or own account, 403 not a Workflow Admin,
 * 404 user not found, 409 last active Workflow Administrator.
 */
export const deactivateUser = async (user: WorkspaceUser): Promise<WorkspaceUser> =>
  toUser(
    await apiRequest<UserResponse>(`/users/${encodeURIComponent(user.id)}/deactivate`, {
      method: 'POST',
    }),
  )

/**
 * Restores a deactivated user. Returns them as "active" if they had set a
 * password, else as "invited" (the API emails a fresh invitation).
 * Errors: 400 not deactivated, 403 not a Workflow Admin, 404 user not found.
 */
export const activateUser = async (user: WorkspaceUser): Promise<WorkspaceUser> =>
  toUser(
    await apiRequest<UserResponse>(`/users/${encodeURIComponent(user.id)}/activate`, {
      method: 'POST',
    }),
  )

/* ---------- Mocked until the endpoints exist (see TODO above) ---------- */

const MOCK_LATENCY_MS = 350

const delay = () => new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))

const nowIso = () => new Date().toISOString()

/** Signs the user out everywhere and sends a fresh invitation. */
export const resetUserAccess = async (user: WorkspaceUser): Promise<WorkspaceUser> => {
  await delay()
  return { ...user, status: 'invited', lastLoginAt: null, invitedAt: nowIso() }
}
