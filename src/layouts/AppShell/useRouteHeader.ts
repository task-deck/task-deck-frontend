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

import { useMatches, type AnyRouteMatch } from '@tanstack/react-router'
import type { AppHeaderProps } from '@/components/AppHeader'
import { brand } from '@/constants/strings'

export type RouteHeader = Pick<AppHeaderProps, 'title' | 'breadcrumbs'>

export type RouteHeaderOption = RouteHeader | ((match: AnyRouteMatch) => RouteHeader)

export const useRouteHeader = (): RouteHeader => {
  const match = useMatches({
    select: (matches) => matches.findLast(({ staticData }) => staticData.header),
  })
  const header = match?.staticData.header

  if (!header) return { title: brand.name }
  return typeof header === 'function' ? header(match) : header
}
