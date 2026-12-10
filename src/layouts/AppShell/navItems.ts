/**
 * Main navigation entries. `to` is type-checked against the route tree,
 * so a typo or a deleted route fails the build.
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

export const navItems: readonly NavItem[] = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/automations', label: 'Automations', icon: Cog },
  { to: '/runs', label: 'Run History', icon: Clock },
  { to: '/analytics', label: 'Analytics', icon: ChartColumn },
  { to: '/reports', label: 'Reports & Results', icon: FileText },
  { to: '/schedules', label: 'Schedules', icon: CalendarDays },
  { to: '/health', label: 'Health', icon: Activity },
  { to: '/status', label: 'Service status', icon: TriangleAlert },
  { to: '/account', label: 'Account', icon: User },
]
