/**
 * Module ids the app knows how to draw. The backend decides which of them a
 * user gets (the `modules` list on login); ids it sends that aren't listed
 * here are ignored.
 */
export const moduleIds = [
  'overview',
  'automations',
  'history',
  'analytics',
  'reports',
  'schedules',
  'health',
  'status',
  'account',
] as const

export type ModuleId = (typeof moduleIds)[number]

export type AuthScope = 'personal' | (string & {})

export interface AuthUser {
  id: string
  username: string
  email: string
  displayName: string
  /** Role key, e.g. "employee". Don't branch on it: check modules instead. */
  role: string
  /** Role name for display, e.g. "Business User". */
  roleLabel: string
  scope: AuthScope
}

export interface AuthSession {
  user: AuthUser
  /** Modules this user may open, in the order the backend sent them. */
  modules: readonly ModuleId[]
}

export interface AuthState {
  user: AuthUser | null
  modules: readonly ModuleId[]
  setSession: (session: AuthSession) => void
  logout: () => void
}
