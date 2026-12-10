/**
 * Light or dark mode. Starts from the system preference until the user picks
 * one, and is persisted so the choice survives a page refresh. main.tsx
 * subscribes to it and applies the theme.
 *
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemeMode } from '@/utils/applyTheme'
import type { ThemeState } from './types'

// jsdom has no matchMedia.
const getSystemMode = (): ThemeMode =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: getSystemMode(),
      toggleMode: () => set(({ mode }) => ({ mode: mode === 'light' ? 'dark' : 'light' })),
    }),
    { name: 'theme', partialize: ({ mode }) => ({ mode }) },
  ),
)
