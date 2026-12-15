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
  /** Modules this user may open, in the order the backend sent them (the nav order). */
  modules: readonly AppModule[]
}

export interface AuthState {
  user: AuthUser | null
  modules: readonly AppModule[]
  setSession: (session: AuthSession) => void
  logout: () => void
}
