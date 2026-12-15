import type { UserStatus } from '@/constants/strings'

export type { UserStatus }

/** A role an admin may assign, from GET /users/roles. Send `value`, show `label`. */
export interface RoleOption {
  value: string
  label: string
}

export interface WorkspaceUser {
  id: string
  username: string
  /** Display name, or the username when the API has none. */
  name: string
  email: string
  /** Role key, e.g. "employee". A string: the backend may add roles. */
  role: string
  /** Role name from the API, e.g. "Business User". */
  roleLabel: string
  /** Usually active / invited / deactivated; unknown values still display. */
  status: UserStatus | (string & {})
  /** ISO date-time; null until the user first signs in. */
  lastLoginAt: string | null
  invitedAt: string | null
}

export interface InviteUserInput {
  email: string
  name: string
  /** A RoleOption value. */
  role: string
}

/** Server-side query for GET /users. Empty role / status mean "all". */
export interface UsersQuery {
  page: number
  pageSize: number
  role: string
  status: string
}

/** One page of users plus the totals for the pagination bar. */
export interface UsersPage {
  items: WorkspaceUser[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

/** Row actions on the Users table. */
export type UserAction = 'resend' | 'activate' | 'deactivate' | 'resetAccess'
