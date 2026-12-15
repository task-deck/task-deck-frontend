/**
 * The title and breadcrumbs for the AppHeader, read from the `header` staticData
 * of the deepest matched route that sets one. A route whose title comes from
 * loaded data passes a function, so no page has to render the header itself.
 *
 * @example
 * ```ts
 * export const Route = createFileRoute('/_app/automations/$id')({
 *   loader: ({ params }) => fetchAutomation(params.id),
 *   staticData: {
 *     header: ({ loaderData }) => ({
 *       title: loaderData.name,
 *       breadcrumbs: [{ label: 'Automations', to: '/automations' }, { label: 'Details' }],
 *     }),
 *   },
 * })
 * ```
 */

import { useLocation, useMatches, type AnyRouteMatch } from '@tanstack/react-router'
import { findModuleForPath } from '@/app/modules'
import type { AppHeaderProps } from '@/components/AppHeader'
import { brand } from '@/constants/strings'
import { useAuthStore } from '@/store/auth'

export type RouteHeader = Pick<AppHeaderProps, 'title' | 'breadcrumbs'>

export type RouteHeaderOption = RouteHeader | ((match: AnyRouteMatch) => RouteHeader)

/**
 * Without a route header, the title is the label the backend gives the current
 * module (so renaming a module on the backend renames the page), else the brand.
 */
export const useRouteHeader = (): RouteHeader => {
  const match = useMatches({
    select: (matches) => matches.findLast(({ staticData }) => staticData.header),
  })
  const pathname = useLocation({ select: (location) => location.pathname })
  const moduleLabel = useAuthStore((state) => findModuleForPath(pathname, state.modules)?.label)
  const header = match?.staticData.header

  if (!header) return { title: moduleLabel ?? brand.name }
  return typeof header === 'function' ? header(match) : header
}
