import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { ApiError } from '@/api/client'
import { routeTree } from '@/routeTree.gen'
import { useAuthStore } from '@/store/auth'
import { useToastStore } from '@/store/toast'
import type { AuthUser } from '@/store/auth'
import { acceptInvitation, logout } from '../api/authApi'

vi.mock('../api/authApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/authApi')>()),
  acceptInvitation: vi.fn(),
  logout: vi.fn(),
}))

const acceptMock = vi.mocked(acceptInvitation)
const logoutMock = vi.mocked(logout)

/** Someone else already signed in in this browser. */
const otherUser: AuthUser = {
  id: '9',
  username: 'admin',
  email: 'admin@example.com',
  displayName: 'Admin',
  role: 'workflow_admin',
  roleLabel: 'Workflow Admin',
  scope: 'org',
  timezoneDisplay: 'local',
}

/** Renders the real route tree, so the test covers the route, its search and PublicLayout. */
const renderAt = async (url: string) => {
  const router = createRouter({
    routeTree,
    context: { getAuth: useAuthStore.getState },
    history: createMemoryHistory({ initialEntries: [url] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('main')
  return router
}

const fill = (password: string, confirm = password) => {
  fireEvent.change(screen.getByLabelText(/^Password/, { selector: 'input' }), {
    target: { value: password },
  })
  fireEvent.change(screen.getByLabelText(/^Confirm password/), { target: { value: confirm } })
}

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Activate account' }))

describe('AcceptInvitationPage', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, modules: [] })
    useToastStore.getState().clear()
    acceptMock.mockReset().mockResolvedValue(undefined)
    logoutMock.mockReset().mockResolvedValue(undefined)
  })

  /**
   * @test
   * Shows the invitation hero and form; the only way on is Sign in.
   */
  it('renders the invitation form with Sign in as the only link', async () => {
    await renderAt('/accept-invitation?token=abc')

    expect(screen.getByRole('heading', { name: 'Accept invitation' })).toBeInTheDocument()
    expect(screen.getByText(/You're invited\./)).toBeInTheDocument()
    expect(screen.getByText('Priya Nair')).toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    const links = within(screen.getByRole('main')).getAllByRole('link')
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Sign in', '/login'],
    ])
  })

  /**
   * @test
   * Both fields have an eye; either one shows and hides both fields together.
   */
  it('shows and hides both passwords from either eye', async () => {
    await renderAt('/accept-invitation?token=abc')
    const fields = [
      screen.getByLabelText(/^Password/, { selector: 'input' }),
      screen.getByLabelText(/^Confirm password/),
    ]
    const [passwordEye, confirmEye] = screen.getAllByRole('button', { name: 'Show password' })

    fireEvent.click(confirmEye)
    fields.forEach((field) => expect(field).toHaveAttribute('type', 'text'))
    expect(passwordEye).toHaveAccessibleName('Hide password')
    expect(confirmEye).toHaveAccessibleName('Hide password')

    fireEvent.click(passwordEye)
    fields.forEach((field) => expect(field).toHaveAttribute('type', 'password'))
  })

  /**
   * @test
   * Each requirement under Password turns from not met (red) to met (green) as the user types.
   */
  it('updates the password checklist as the user types', async () => {
    await renderAt('/accept-invitation?token=abc')
    const checklist = screen.getByRole('list', { name: 'Password requirements' })
    const rules = () =>
      within(checklist)
        .getAllByRole('listitem')
        .map((item) => [item.textContent, item.dataset.met])

    expect(rules()).toEqual([
      ['At least 8 characters (not met)', 'false'],
      ['One uppercase letter (not met)', 'false'],
      ['One lowercase letter (not met)', 'false'],
      ['One number (not met)', 'false'],
      ['One special character (not met)', 'false'],
    ])

    fireEvent.change(screen.getByLabelText(/^Password/, { selector: 'input' }), {
      target: { value: 'abc1' },
    })
    expect(rules()).toEqual([
      ['At least 8 characters (not met)', 'false'],
      ['One uppercase letter (not met)', 'false'],
      ['One lowercase letter (met)', 'true'],
      ['One number (met)', 'true'],
      ['One special character (not met)', 'false'],
    ])

    fireEvent.change(screen.getByLabelText(/^Password/, { selector: 'input' }), {
      target: { value: 'Abcdef1!' },
    })
    expect(rules().every(([, met]) => met === 'true')).toBe(true)
  })

  /**
   * @test
   * A password missing a requirement is not sent.
   */
  it('blocks a password that misses a requirement', async () => {
    await renderAt('/accept-invitation?token=abc')

    fill('lowercase-only-1')
    submit()

    expect(await screen.findByText('Meet every password requirement below.')).toBeInTheDocument()
    expect(acceptMock).not.toHaveBeenCalled()
  })

  /**
   * @test
   * The submit button stays enabled; submitting empty fields reports them.
   */
  it('reports empty fields on submit', async () => {
    await renderAt('/accept-invitation?token=abc')

    const button = screen.getByRole('button', { name: 'Activate account' })
    expect(button).toBeEnabled()
    fireEvent.click(button)

    expect(await screen.findByText('Meet every password requirement below.')).toBeInTheDocument()
    expect(acceptMock).not.toHaveBeenCalled()
  })

  /**
   * @test
   * Too short or mismatched passwords show field errors and send nothing.
   */
  it('checks the password before sending it', async () => {
    await renderAt('/accept-invitation?token=abc')

    fill('short')
    submit()
    expect(await screen.findByText('Meet every password requirement below.')).toBeInTheDocument()

    fill('Long-enough-1', 'Long-enough-2')
    expect(screen.queryByText('Meet every password requirement below.')).not.toBeInTheDocument()
    submit()
    expect(screen.getByText("Passwords don't match.")).toBeInTheDocument()
    expect(acceptMock).not.toHaveBeenCalled()
  })

  /**
   * @test
   * A valid password is sent once with the link's token; a "Password updated"
   * toast is raised and /login replaces the page, so Back doesn't return to it.
   */
  it('activates the account, raises a toast and goes to sign in', async () => {
    const router = await renderAt('/accept-invitation?token=abc')
    const historyLength = router.history.length

    fill('Correct-horse1')
    submit()

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(acceptMock).toHaveBeenCalledTimes(1)
    expect(acceptMock).toHaveBeenCalledWith({ token: 'abc', password: 'Correct-horse1' })
    expect(router.history.length).toBe(historyLength)
    expect(await screen.findByText('Password updated')).toBeInTheDocument()
    expect(
      screen.getByText('Your account is active. Sign in with your new password.'),
    ).toBeInTheDocument()
  })

  /**
   * @test
   * The link exactly as the invitation email sends it (any origin; only the
   * path and token matter): the token reaches the API unchanged, "-" and "_"
   * included, for a signed-out visitor and for a browser with someone signed in.
   */
  it.each([
    ['signed out', null],
    ['someone else signed in', otherUser],
  ])('opens the email link and sends its token (%s)', async (_, user) => {
    useAuthStore.setState({ user, modules: [] })
    const emailToken = 'nCjjW_NqRcH00jDoJeX-i9ES_oFFVlpNbcDV0_MCyms'
    const router = await renderAt(`/accept-invitation?token=${emailToken}`)

    expect(router.state.location.pathname).toBe('/accept-invitation')
    expect(screen.getByRole('heading', { name: 'Accept invitation' })).toBeInTheDocument()

    fill('Correct-horse1')
    submit()

    await waitFor(() => expect(acceptMock).toHaveBeenCalledTimes(1))
    expect(acceptMock).toHaveBeenCalledWith({ token: emailToken, password: 'Correct-horse1' })
  })

  /**
   * @test
   * Someone else signed in: they are signed out as the link opens (session
   * cleared, cookies revoked), so after activating, Sign in shows the form for
   * the new account instead of sending the invitee into the other session.
   */
  it('signs out another signed-in user, then lands on the sign-in form', async () => {
    useAuthStore.setState({ user: otherUser, modules: [] })
    const router = await renderAt('/accept-invitation?token=abc')

    expect(useAuthStore.getState().user).toBeNull()
    expect(logoutMock).toHaveBeenCalledTimes(1)

    fill('Correct-horse1')
    submit()

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(logoutMock).toHaveBeenCalledTimes(1)
  })

  /**
   * @test
   * No sign-out without a token (nothing to accept), or when no one is signed in.
   */
  it('keeps the session on a link without a token, and skips logout when signed out', async () => {
    useAuthStore.setState({ user: otherUser, modules: [] })
    await renderAt('/accept-invitation')

    expect(useAuthStore.getState().user).toEqual(otherUser)

    useAuthStore.setState({ user: null, modules: [] })
    await renderAt('/accept-invitation?token=abc')

    expect(logoutMock).not.toHaveBeenCalled()
  })

  /**
   * @test
   * A failed logout request doesn't block the page: the local session is
   * already gone and the form works.
   */
  it('still shows the form when the logout request fails', async () => {
    logoutMock.mockRejectedValue(new TypeError('Failed to fetch'))
    useAuthStore.setState({ user: otherUser, modules: [] })
    await renderAt('/accept-invitation?token=abc')

    expect(useAuthStore.getState().user).toBeNull()
    expect(screen.getByRole('heading', { name: 'Accept invitation' })).toBeInTheDocument()
  })

  /**
   * @test
   * A link the API rejects (400: invalid, expired or already used) shows the
   * invalid-link view, and raises no toast.
   */
  it('shows the invalid-link view when the API rejects the token', async () => {
    acceptMock.mockRejectedValue(new ApiError(400, 'Invalid or expired invitation token'))
    const router = await renderAt('/accept-invitation?token=old')

    fill('Correct-horse1')
    submit()

    expect(
      await screen.findByRole('heading', { name: 'Invitation link not valid' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/accept-invitation')
    expect(screen.queryByText('Password updated')).not.toBeInTheDocument()
  })

  /**
   * @test
   * A 422 about the token (missing or malformed) is a bad link too.
   */
  it('shows the invalid-link view for a 422 on the token', async () => {
    acceptMock.mockRejectedValue(new ApiError(422, 'Field required', { token: 'Field required' }))
    await renderAt('/accept-invitation?token=abc')

    fill('Correct-horse1')
    submit()

    expect(
      await screen.findByRole('heading', { name: 'Invitation link not valid' }),
    ).toBeInTheDocument()
  })

  /**
   * @test
   * A server or network failure keeps the user on the form with a message and
   * lets them try again.
   */
  it('keeps the form and allows a retry after a network failure', async () => {
    acceptMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const router = await renderAt('/accept-invitation?token=abc')

    fill('Correct-horse1')
    submit()

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the server.")
    expect(screen.getByRole('button', { name: 'Activate account' })).toBeEnabled()

    submit()
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(acceptMock).toHaveBeenCalledTimes(2)
  })

  /**
   * @test
   * A password the API rejects (422) shows its message on the field.
   */
  it('shows the API password error on the field', async () => {
    acceptMock.mockRejectedValue(
      new ApiError(422, 'Too common', { password: 'Password is too common.' }),
    )
    await renderAt('/accept-invitation?token=abc')

    fill('Password1!')
    submit()

    expect(await screen.findByText('Password is too common.')).toBeInTheDocument()
    expect(screen.getByLabelText(/^Password/, { selector: 'input' })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  })

  /**
   * @test
   * No token in the URL: nothing to accept, straight to the invalid-link view.
   */
  it('shows the invalid-link view without a token', async () => {
    await renderAt('/accept-invitation')

    expect(screen.getByRole('heading', { name: 'Invitation link not valid' })).toBeInTheDocument()
    expect(screen.queryByLabelText(/^Password/, { selector: 'input' })).not.toBeInTheDocument()
  })

  /**
   * @test
   * Login keeps its own hero.
   */
  it('leaves the sign-in hero on the login page', async () => {
    await renderAt('/login')

    expect(screen.getByText(/Run the work\./)).toBeInTheDocument()
    expect(screen.queryByText(/You're invited\./)).not.toBeInTheDocument()
  })
})
