import type { ThemeMode } from '@/utils/applyTheme'

export interface ThemeState {
  mode: ThemeMode
  toggleMode: () => void
}
