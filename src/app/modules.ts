/**
 * Helpers over the backend's module list (AppModule[] in the auth store).
 * Access is by path: a URL is open when it is a granted module's path or below
 * it (/users, /users/123). UX only: the API must still reject requests for
 * modules the user doesn't have.
 *
 */

import type { AppModule } from '@/store/auth'

/** Drops trailing slashes ("/users/" → "/users"); "/" stays "/". */
export const normalizePath = (path: string): string => path.replace(/\/+$/, '') || '/'

/** The granted module that owns `pathname` (longest matching path wins), if any. */
export const findModuleForPath = (
  pathname: string,
  modules: readonly AppModule[],
): AppModule | undefined => {
  const path = normalizePath(pathname)
  let match: AppModule | undefined
  for (const module of modules) {
    const owns = path === module.path || path.startsWith(`${module.path}/`)
    if (owns && (!match || module.path.length > match.path.length)) match = module
  }
  return match
}

export const isPathGranted = (pathname: string, modules: readonly AppModule[]): boolean =>
  findModuleForPath(pathname, modules) !== undefined

/** Where to land after sign-in or on "/": the first module the backend listed. */
export const getHomePath = (modules: readonly AppModule[]): string | undefined => modules[0]?.path
