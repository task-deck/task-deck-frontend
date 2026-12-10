export interface AuthUser {
  name: string
}

export interface AuthState {
  user: AuthUser | null
  login: (user: AuthUser) => void
  logout: () => void
}
