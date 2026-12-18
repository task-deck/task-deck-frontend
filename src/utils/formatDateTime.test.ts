import { formatDateTime } from './formatDateTime'

/** 09:30 UTC = 15:00 in India, the example from the PATCH /account notes. */
const SIGN_IN = '2026-12-16T09:30:00+00:00'

const browserTime = (value: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(value))

describe('formatDateTime', () => {
  /**
   * @test
   * `utc` shows the time as the API sent it, whatever the browser's zone.
   */
  it('shows UTC as returned', () => {
    expect(formatDateTime(SIGN_IN, 'utc')).toBe('16 Dec 2026, 09:30')
  })

  /**
   * @test
   * `local` (and the default) converts to the browser's zone.
   */
  it('shows local time in the browser zone by default', () => {
    expect(formatDateTime(SIGN_IN, 'local')).toBe(browserTime(SIGN_IN))
    expect(formatDateTime(SIGN_IN)).toBe(browserTime(SIGN_IN))
  })

  /**
   * @test
   * Empty or invalid values give the fallback.
   */
  it('returns the fallback for empty or invalid values', () => {
    expect(formatDateTime(null, 'utc')).toBe('—')
    expect(formatDateTime('', 'local')).toBe('—')
    expect(formatDateTime('not a date', 'utc', 'Never')).toBe('Never')
  })
})
