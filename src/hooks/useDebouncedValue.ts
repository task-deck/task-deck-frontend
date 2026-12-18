/**
 * Returns `value` once it has stopped changing for `delayMs`. Use it to send
 * typed text to the server without a request per keystroke.
 *
 * @example
 * ```tsx
 * const [search, setSearch] = useState('')
 * const query = useDebouncedValue(search, 300)
 * ```
 */

import { useEffect, useState } from 'react'

export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
