/**
 * Writes the theme colors and the chosen accent theme onto :root as CSS variables
 * (e.g. colors.light.sidebarBg → --sidebar-bg) so SCSS modules can use var(--token).
 *
 */

import { accentThemes, colors, defaultAccentTheme } from '@/constants/styles'

export type ThemeMode = keyof typeof colors
export type AccentTheme = keyof typeof accentThemes

const toCssVar = (key: string) => `--${key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)}`

export const applyTheme = (
  mode: ThemeMode = 'light',
  accent: AccentTheme = defaultAccentTheme,
  root: HTMLElement = document.documentElement,
): void => {
  const tokens = { ...colors[mode], ...accentThemes[accent][mode] }

  for (const [key, value] of Object.entries(tokens)) {
    root.style.setProperty(toCssVar(key), value)
  }
  root.dataset.theme = mode
  // Native controls and scrollbars follow the chosen mode, not the system's.
  root.style.colorScheme = mode
}
