/**
 * Formats an ISO date-time for display, e.g. "31 Oct 2026, 08:12", in the
 * user's timezone_display: `local` (the browser's zone, the default) or `utc`.
 * The API always sends UTC with the zone included; convert only here, when
 * rendering. In components use <DateTime />, which reads the preference.
 * One formatter per mode is created once and reused, which matters when a
 * table formats every row.
 *
 */

import type { TimezoneDisplay } from '@/store/auth'

const formatOptions: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
}

const formatters: Record<TimezoneDisplay, Intl.DateTimeFormat> = {
  local: new Intl.DateTimeFormat('en-GB', formatOptions),
  utc: new Intl.DateTimeFormat('en-GB', { ...formatOptions, timeZone: 'UTC' }),
}

/** Returns `fallback` when the value is empty or not a valid date. */
export const formatDateTime = (
  value: string | null | undefined,
  timezoneDisplay: TimezoneDisplay = 'local',
  fallback = '—',
): string => {
  if (!value) return fallback
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return fallback
  return (formatters[timezoneDisplay] ?? formatters.local).format(date)
}
