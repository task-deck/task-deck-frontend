/**
 * Module registry: how each module the backend can grant is drawn in the nav.
 * The backend sends module ids; the route, label and icon live here so `to`
 * stays type-checked against the route tree (a typo or deleted route fails the build).
 *
 */

import {
  Activity,
  CalendarDays,
  ChartColumn,
  Clock,
  Cog,
  FileText,
  LayoutGrid,
  TriangleAlert,
  User,
} from 'lucide-react'
import type { NavItem } from '@/components/LeftNav'
import type { ModuleId } from '@/store/auth'

export const moduleNavItems = {
  overview: { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  automations: { to: '/automations', label: 'Automations', icon: Cog },
  history: { to: '/runs', label: 'Run History', icon: Clock },
  analytics: { to: '/analytics', label: 'Analytics', icon: ChartColumn },
  reports: { to: '/reports', label: 'Reports & Results', icon: FileText },
  schedules: { to: '/schedules', label: 'Schedules', icon: CalendarDays },
  health: { to: '/health', label: 'Health', icon: Activity },
  status: { to: '/status', label: 'Service status', icon: TriangleAlert },
  account: { to: '/account', label: 'Account', icon: User },
} as const satisfies Record<ModuleId, NavItem>

/** Nav entries for the granted modules, in the backend's order. */
export const getNavItems = (modules: readonly ModuleId[]): NavItem[] =>
  modules.map((id) => moduleNavItems[id])

/** Where to land after sign-in when no `?redirect=` is given: the first granted module. */
export const getHomePath = (modules: readonly ModuleId[]): string =>
  modules.length ? moduleNavItems[modules[0]].to : moduleNavItems.overview.to
