import { act, render, screen } from '@testing-library/react'
import { useAuthStore, type AuthUser } from '@/store/auth'
import { formatDateTime } from '@/utils/formatDateTime'
import DateTime from './DateTime'

const SIGN_IN = '2026-12-16T09:30:00+00:00'

const user = (timezoneDisplay: AuthUser['timezoneDisplay']): AuthUser => ({
  id: '1',
  username: 'jordan.lee',
  email: 'jordan.lee@acme.com',
  displayName: 'Jordan Lee',
  role: 'employee',
  roleLabel: 'Business User',
  scope: 'personal',
  timezoneDisplay,
})

describe('DateTime', () => {
  afterEach(() => {
    act(() => useAuthStore.setState({ user: null, modules: [] }))
  })

  /**
   * @test
   * Follows the signed-in user's timezone_display, and re-labels at once when it changes.
   */
  it('shows the time in the user preference and updates when it changes', () => {
    act(() => useAuthStore.setState({ user: user('utc'), modules: [] }))
    render(<DateTime value={SIGN_IN} />)

    const time = screen.getByText('16 Dec 2026, 09:30')
    expect(time.tagName).toBe('TIME')
    expect(time).toHaveAttribute('datetime', SIGN_IN)

    act(() => useAuthStore.setState({ user: user('local'), modules: [] }))
    expect(screen.getByText(formatDateTime(SIGN_IN, 'local'))).toBeInTheDocument()
  })

  /**
   * @test
   * No user, or a session persisted before the field existed, shows local time.
   */
  it('falls back to local time without a preference', () => {
    const legacy = { ...user('utc'), timezoneDisplay: undefined } as unknown as AuthUser
    act(() => useAuthStore.setState({ user: legacy, modules: [] }))
    render(<DateTime value={SIGN_IN} />)

    expect(screen.getByText(formatDateTime(SIGN_IN, 'local'))).toBeInTheDocument()
  })

  /**
   * @test
   * An empty value shows the fallback text, not a <time>.
   */
  it('shows the fallback for an empty value', () => {
    const { container } = render(<DateTime value={null} />)

    expect(container).toHaveTextContent('—')
    expect(container.querySelector('time')).toBeNull()
  })
})
