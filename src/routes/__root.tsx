import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import type { RouterContext } from '@/app/router'
import ErrorPage from '@/features/errors/pages/ErrorPage'
import NotFoundPage from '@/features/errors/pages/NotFoundPage'

export const Route = createRootRouteWithContext<RouterContext>()({
  component: Outlet,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorPage,
})
