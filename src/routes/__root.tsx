import { createRootRouteWithContext } from '@tanstack/react-router'
import type { RouterContext } from '@/app/router'
import ErrorPage from '@/features/errors/pages/ErrorPage'
import NotFoundPage from '@/features/errors/pages/NotFoundPage'
import RootLayout from '@/layouts/RootLayout'

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorPage,
})
