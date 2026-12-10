import { RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { router } from './app/router'
import { useThemeStore } from './store/theme'
import { applyTheme } from './utils/applyTheme'

applyTheme(useThemeStore.getState().mode)
useThemeStore.subscribe(({ mode }) => applyTheme(mode))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
