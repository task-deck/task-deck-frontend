/**
 * Formats an ISO date-time for display, e.g. "31 Oct 2026, 08:12".
 * The formatter is created once and reused, which matters when a table formats every row.
 *
 */

const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

/** Returns `fallback` when the value is empty or not a valid date. */
export const formatDateTime = (value: string | null | undefined, fallback = '—'): string => {
  if (!value) return fallback
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? fallback : dateTimeFormat.format(date)
}
