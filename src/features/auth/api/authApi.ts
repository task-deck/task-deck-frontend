/**
 * Auth endpoints. The API sets the access and refresh tokens as httpOnly
 * cookies, so the token fields in the response body are ignored here.
 *
 */

import { apiRequest } from '@/api/client'
import { moduleIds, type AuthSession, type ModuleId } from '@/store/auth'

export interface LoginCredentials {
  /** Username or email. */
  username: string
  password: string
}

interface LoginResponse {
  user: {
    id: string
    username: string
    email: string
    display_name: string
    role: string
    role_label: string
    scope: string
  }
  modules: { id: string; label: string; path: string }[]
}

const knownModuleIds = new Set<string>(moduleIds)

const isModuleId = (id: string): id is ModuleId => knownModuleIds.has(id)

const toSession = ({ user, modules }: LoginResponse): AuthSession => ({
  user: {
    id: user.id,
    username: user.username,
    email: user.email,
    displayName: user.display_name,
    role: user.role,
    roleLabel: user.role_label,
    scope: user.scope,
  },
  modules: modules.map(({ id }) => id).filter(isModuleId),
})

export const login = async (credentials: LoginCredentials): Promise<AuthSession> =>
  toSession(await apiRequest<LoginResponse>('/auth/login', { method: 'POST', body: credentials }))

/** Revokes the refresh token and clears the auth cookies (204, empty body). */
export const logout = (): Promise<void> => apiRequest<void>('/auth/logout', { method: 'POST' })
