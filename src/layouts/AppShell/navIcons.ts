/**
 * Icons for the main navigation, drawn from the design's SVGs (24×24 viewBox,
 * 2px stroke). Built with createLucideIcon so they take the same props as any
 * Lucide icon (size, className, aria-hidden, ...).
 *
 */

import { createLucideIcon, type LucideIcon } from 'lucide-react'

export const OverviewIcon = createLucideIcon('nav-overview', [
  ['rect', { x: '3', y: '3', width: '7', height: '7', rx: '1' }],
  ['rect', { x: '14', y: '3', width: '7', height: '7', rx: '1' }],
  ['rect', { x: '3', y: '14', width: '7', height: '7', rx: '1' }],
  ['rect', { x: '14', y: '14', width: '7', height: '7', rx: '1' }],
])

export const AutomationsIcon = createLucideIcon('nav-automations', [
  [
    'path',
    {
      d: 'M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83',
    },
  ],
  ['circle', { cx: '12', cy: '12', r: '3' }],
])

export const HistoryIcon = createLucideIcon('nav-history', [
  ['circle', { cx: '12', cy: '12', r: '9' }],
  ['path', { d: 'M12 7v5l3 2' }],
])

export const AnalyticsIcon = createLucideIcon('nav-analytics', [
  ['path', { d: 'M4 19V5M4 19h16' }],
  ['path', { d: 'M8 17V10M12 17V7M16 17v-4' }],
])

export const ReportsIcon = createLucideIcon('nav-reports', [
  ['path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }],
  ['path', { d: 'M14 2v6h6M8 13h8M8 17h5' }],
])

export const SchedulesIcon = createLucideIcon('nav-schedules', [
  ['rect', { x: '3', y: '4', width: '18', height: '18', rx: '1' }],
  ['path', { d: 'M16 2v4M8 2v4M3 10h18' }],
])

export const HealthIcon = createLucideIcon('nav-health', [
  ['path', { d: 'M22 12h-4l-3 9L9 3l-3 9H2' }],
])

export const IncidentsIcon = createLucideIcon('nav-incidents', [
  ['path', { d: 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z' }],
  ['path', { d: 'M12 9v4M12 17h.01' }],
])

export const UsersIcon = createLucideIcon('nav-users', [
  ['path', { d: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }],
  ['circle', { cx: '9', cy: '7', r: '4' }],
  ['path', { d: 'M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75' }],
])

export const AuditIcon = createLucideIcon('nav-audit', [
  ['path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }],
  ['path', { d: 'M14 2v6h6M9 13h6M9 17h4' }],
])

export const AdminIcon = createLucideIcon('nav-admin', [
  ['circle', { cx: '12', cy: '12', r: '3' }],
  [
    'path',
    {
      d: 'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    },
  ],
])

export const AccountIcon = createLucideIcon('nav-account', [
  ['path', { d: 'M20 21a8 8 0 0 0-16 0' }],
  ['circle', { cx: '12', cy: '7', r: '4' }],
])

/**
 * The backend's module `icon` keys → icons. The only per-module code in the
 * frontend, and optional: a key that isn't listed (e.g. a brand-new module's)
 * gets DefaultModuleIcon, so the module still shows in the nav.
 * To give a new module its own icon, add its key here.
 */
const moduleIcons = new Map<string, LucideIcon>([
  ['grid', OverviewIcon],
  ['automation', AutomationsIcon],
  ['clock', HistoryIcon],
  ['bar-chart', AnalyticsIcon],
  ['file-text', ReportsIcon],
  ['calendar', SchedulesIcon],
  ['pulse', HealthIcon],
  ['alert-triangle', IncidentsIcon],
  ['users', UsersIcon],
  ['settings', AdminIcon],
  ['file-list', AuditIcon],
  ['user', AccountIcon],
])

/** Generic icon for modules whose `icon` key has no entry above. */
export const DefaultModuleIcon = createLucideIcon('nav-default', [
  ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '1' }],
  ['path', { d: 'M8 12h8M12 8v8' }],
])

export const getModuleIcon = (key: string): LucideIcon => moduleIcons.get(key) ?? DefaultModuleIcon
