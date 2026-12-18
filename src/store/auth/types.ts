/**
 * A module the user may open, exactly as the backend describes it (login and
 * GET /auth/me). The frontend has no list of its own: the nav, the home page and
 * route access are all built from these, so a new module needs no frontend change.
 */
export interface AppModule {
  /** Stable key, e.g. "users". */
  id: string
  /** Nav and header text, e.g. "Users". */
  label: string
  /** App path, e.g. "/users". Sub-pages (/users/123) belong to the same module. */
  path: string
  /** Icon key, e.g. "users"; unknown keys get a generic icon (see navIcons.ts). */
  icon: string
}

export type AuthScope = 'personal' | (string & {})

/**
 * How to show timestamps (the user's Account preference): `local` = the
 * browser's time zone, `utc` = as the API sends them. Display only; API
 * values are always UTC.
 */
export type TimezoneDisplay = 'local' | 'utc'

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
  /**
   * Read it through <DateTime /> or formatDateTime, never directly. Sessions
   * persisted before this field existed lack it until GET /auth/me refreshes them.
   */
  timezoneDisplay: TimezoneDisplay
}

export interface AuthSession {
  user: AuthUser
  /** Modules this user may open, in the order the backend sent them (the nav order). */
  modules: readonly AppModule[]
}

export interface AuthState {
  user: AuthUser | null
  modules: readonly AppModule[]
  setSession: (session: AuthSession) => void
  logout: () => void
}
