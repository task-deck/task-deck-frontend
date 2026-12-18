/**
 * Auth endpoints. The API sets the access and refresh tokens as httpOnly
 * cookies, so the token fields in the response body are ignored here.
 * Login and GET /auth/me return the same user + modules shape.
 *
 */

import { apiRequest } from '@/api/client'
import { normalizePath } from '@/app/modules'
import type { AppModule, AuthSession } from '@/store/auth'

export interface LoginCredentials {
  /** Username or email. */
  username: string
  password: string
}

interface ModuleResponse {
  id: string
  label: string
  path: string
  icon?: string | null
}

interface SessionResponse {
  user: {
    id: string
    username: string
    email: string
    display_name: string
    role: string
    role_label: string
    scope: string
    /** "local" or "utc". */
    timezone_display?: string
  }
  modules: ModuleResponse[]
}

/**
 * An in-app path: "/" plus letters, digits, "-", "_" and "/" segments. Rejects
 * full URLs and "//host" so a bad module can't send the nav to another site.
 */
const MODULE_PATH = /^\/[\w-]+(\/[\w-]+)*\/?$/

/** Keeps well-formed modules (first one wins per id and per path), in the backend's order. */
const toModules = (modules: readonly ModuleResponse[]): AppModule[] => {
  const seenIds = new Set<string>()
  const seenPaths = new Set<string>()
  const result: AppModule[] = []
  for (const { id, label, path, icon } of modules) {
    if (typeof id !== 'string' || typeof path !== 'string' || !MODULE_PATH.test(path)) continue
    const normalized = normalizePath(path)
    if (seenIds.has(id) || seenPaths.has(normalized)) continue
    seenIds.add(id)
    seenPaths.add(normalized)
    result.push({ id, label: label || id, path: normalized, icon: icon ?? '' })
  }
  return result
}

const toSession = ({ user, modules }: SessionResponse): AuthSession => ({
  user: {
    id: user.id,
    username: user.username,
    email: user.email,
    displayName: user.display_name,
    role: user.role,
    roleLabel: user.role_label,
    scope: user.scope,
    // Anything but "utc" (missing, unknown) shows browser time, the API's default.
    timezoneDisplay: user.timezone_display === 'utc' ? 'utc' : 'local',
  },
  modules: toModules(modules ?? []),
})

export const login = async (credentials: LoginCredentials): Promise<AuthSession> =>
  toSession(await apiRequest<SessionResponse>('/auth/login', { method: 'POST', body: credentials }))

/** The signed-in user and their modules, from the access cookie (no new tokens). 401 when signed out. */
export const getCurrentUser = async (): Promise<AuthSession> =>
  toSession(await apiRequest<SessionResponse>('/auth/me'))

/** Revokes the refresh token and clears the auth cookies (204, empty body). */
export const logout = (): Promise<void> => apiRequest<void>('/auth/logout', { method: 'POST' })

export interface AcceptInvitationInput {
  /** The `token` query parameter of the invitation email's link. */
  token: string
  password: string
}

/** Path of the accept-invitation endpoint. Signed out, so never refreshed (see api/client). */
export const ACCEPT_INVITATION_PATH = '/auth/accept-invitation'

/**
 * Sets the invited user's password, makes them active and consumes the token
 * (204, empty body). Does not sign them in: they sign in afterward via /auth/login.
 * Errors: 400 token invalid, expired or already used; 422 password too short or
 * a field missing (per-field messages in `ApiError.fieldErrors`).
 */
export const acceptInvitation = ({ token, password }: AcceptInvitationInput): Promise<void> =>
  apiRequest<void>(ACCEPT_INVITATION_PATH, { method: 'POST', body: { token, password } })
