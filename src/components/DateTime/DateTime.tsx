/**
 * A timestamp from the API, shown in the signed-in user's timezone_display
 * (local or UTC). Reads the preference from the auth store itself, so when it
 * changes every timestamp re-labels at once, even inside memoized table rows,
 * and column definitions can stay module constants.
 *
 * @example
 * ```tsx
 * cell: (info) => <DateTime value={info.getValue()} />
 * ```
 */

import { useAuthStore } from '@/store/auth'
import { formatDateTime } from '@/utils/formatDateTime'

interface DateTimeProps {
  /** ISO date-time from the API (UTC). */
  value: string | null | undefined
  /** Shown when the value is empty or not a valid date. */
  fallback?: string
}

export default function DateTime({ value, fallback = '—' }: DateTimeProps) {
  // Anything but "utc" (including a session persisted before the field existed) is local.
  const timezoneDisplay = useAuthStore((state) =>
    state.user?.timezoneDisplay === 'utc' ? 'utc' : 'local',
  )
  const text = formatDateTime(value, timezoneDisplay, fallback)
  return text === fallback ? text : <time dateTime={value ?? undefined}>{text}</time>
}
