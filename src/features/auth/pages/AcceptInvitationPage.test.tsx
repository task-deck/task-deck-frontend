import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { ApiError } from '@/api/client'
import { routeTree } from '@/routeTree.gen'
import { useAuthStore } from '@/store/auth'
import { acceptInvitation } from '../api/authApi'

vi.mock('../api/authApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/authApi')>()),
  acceptInvitation: vi.fn(),
}))

const acceptMock = vi.mocked(acceptInvitation)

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
    acceptMock.mockReset().mockResolvedValue(undefined)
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
   * A valid password is sent with the link's token; Sign in then replaces the
   * page with /login.
   */
  it('activates the account and goes to sign in', async () => {
    const router = await renderAt('/accept-invitation?token=abc')

    fill('Correct-horse1')
    submit()

    expect(await screen.findByRole('heading', { name: 'Account activated' })).toHaveFocus()
    expect(acceptMock).toHaveBeenCalledWith({ token: 'abc', password: 'Correct-horse1' })

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })

  /**
   * @test
   * A link the API rejects (expired, used) shows the invalid-link view.
   */
  it('shows the invalid-link view when the API rejects the token', async () => {
    acceptMock.mockRejectedValue(new ApiError(410, 'Invitation expired'))
    await renderAt('/accept-invitation?token=old')

    fill('Correct-horse1')
    submit()

    expect(
      await screen.findByRole('heading', { name: 'Invitation link not valid' }),
    ).toBeInTheDocument()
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
