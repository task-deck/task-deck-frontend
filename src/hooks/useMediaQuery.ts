/**
 * Subscribes to a CSS media query and re-renders when it starts or stops matching.
 * Use only when the component tree must change (e.g. sidebar vs drawer); keep purely
 * visual changes in SCSS with the _breakpoints.scss mixins.
 *
 * @example
 * ```tsx
 * import { useBreakpointUp } from '@/hooks/useMediaQuery'
 *
 * export default function Shell() {
 *   const isDesktop = useBreakpointUp('lg')
 *   return isDesktop ? <Sidebar /> : <Drawer />
 * }
 * ```
 */

import { useCallback, useSyncExternalStore } from 'react'
import { breakpoints } from '@/constants/styles'

export type Breakpoint = keyof typeof breakpoints

export const useMediaQuery = (query: string): boolean => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mediaQuery = window.matchMedia(query)
      mediaQuery.addEventListener('change', onChange)
      return () => mediaQuery.removeEventListener('change', onChange)
    },
    [query],
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** True when the viewport is at least `breakpoint` wide (same as the SCSS `up` mixin). */
export const useBreakpointUp = (breakpoint: Breakpoint): boolean =>
  useMediaQuery(`(min-width: ${breakpoints[breakpoint]})`)
