/**
 * Returns `target` when it is a path inside this app, otherwise `fallback`.
 * Used for the login `?redirect=` param so it can't send users to another site.
 *
 */

/** "/" sends signed-in users on to their first module. */
export const getSafeRedirect = (target: string | undefined, fallback = '/'): string =>
  target?.startsWith('/') && !target.startsWith('//') && !target.startsWith('/\\')
    ? target
    : fallback
