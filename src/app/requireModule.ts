/**
 * Route guard for a module page: users without the module get the not-found
 * page, so typing a hidden URL doesn't open it. UX only: the API must still
 * reject requests for modules the user doesn't have.
 *
 * @example
 * ```ts
 * export const Route = createFileRoute('/_app/runs')({
 *   beforeLoad: requireModule('history'),
 * })
 * ```
 */

import { notFound } from '@tanstack/react-router'
import type { RouterContext } from '@/app/router'
import type { ModuleId } from '@/store/auth'

export const requireModule =
  (moduleId: ModuleId) =>
  ({ context }: { context: RouterContext }) => {
    if (!context.getAuth().modules.includes(moduleId)) throw notFound()
  }
