import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { routeTree } from '@/routeTree.gen'
import { useAuthStore, type AuthSession } from '@/store/auth'

const session: AuthSession = {
  user: {
    id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    username: 'jordan.lee',
    email: 'jordan.lee@acme.com',
    displayName: 'Jordan',
    role: 'employee',
    roleLabel: 'Business User',
    scope: 'personal',
  },
  modules: ['overview', 'automations', 'history', 'reports', 'schedules', 'account'],
}

/** The /auth/login response body, as the API sends it (snake_case, tokens included). */
const loginResponse = {
  access_token: 'access',
  refresh_token: 'refresh',
  token_type: 'bearer',
  user: {
    id: session.user.id,
    username: session.user.username,
    email: session.user.email,
    display_name: session.user.displayName,
    role: session.user.role,
    role_label: session.user.roleLabel,
    scope: session.user.scope,
  },
  modules: [
    ...session.modules.map((id) => ({ id, label: id, path: `/${id}` })),
    { id: 'not-in-this-app', label: 'Unknown', path: '/unknown' },
  ],
}

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const signIn = () => useAuthStore.getState().setSession(session)

/** Renders the real route tree at `path`, without touching the browser URL. */
const renderAt = (path: string) => {
  const router = createRouter({
    routeTree,
    context: { getAuth: useAuthStore.getState },
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  render(<RouterProvider router={router} />)
  return router
}

describe('router', () => {
  /** What the fake matchMedia reports for AppShell's lg breakpoint. */
  let isDesktop = true

  beforeEach(() => {
    isDesktop = true
    // jsdom has no matchMedia (AppShell checks the lg breakpoint) or scrollTo (scroll restoration).
    vi.stubGlobal('matchMedia', (query: string) => ({
      media: query,
      matches: isDesktop,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    vi.stubGlobal('scrollTo', () => {})
    useAuthStore.getState().logout()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  /**
   * @test
   * Signed-out users are sent to login, remembering where they were going.
   */
  it('redirects signed-out users to login', async () => {
    const router = renderAt('/dashboard?tab=runs')

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.search).toEqual({ redirect: '/dashboard?tab=runs' })
  })

  /**
   * @test
   * Signing in returns the user to the page they asked for.
   */
  it('returns to the requested page after sign-in', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(loginResponse))
    vi.stubGlobal('fetch', fetchMock)
    const router = renderAt('/dashboard')

    fireEvent.change(await screen.findByLabelText(/Username/), {
      target: { value: ' jordan.lee ' },
    })
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Overview' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/dashboard')
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/login$/),
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ username: 'jordan.lee', password: 'secret' }),
      }),
    )
    // Tokens live in httpOnly cookies; only the profile and known modules are kept.
    expect(useAuthStore.getState()).toMatchObject(session)
    expect(localStorage.getItem('auth')).not.toContain('access')
  })

  /**
   * @test
   * A rejected sign-in shows an error and stays on the login page.
   */
  it('shows an error when the credentials are rejected', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ detail: 'Invalid credentials' }, 401)),
    )
    const router = renderAt('/login')

    fireEvent.change(await screen.findByLabelText(/Username/), { target: { value: 'jordan' } })
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: 'wrong' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect username or password.')
    expect(useAuthStore.getState().user).toBeNull()
    expect(router.state.location.pathname).toBe('/login')
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled()
  })

  /**
   * @test
   * The nav lists only the user's modules, and a module URL they don't have shows not found.
   */
  it('limits the nav and routes to the granted modules', async () => {
    signIn()
    renderAt('/analytics')

    expect(await screen.findByText('Page not found')).toBeInTheDocument()

    renderAt('/dashboard')
    const nav = await screen.findByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Run History' })).toBeInTheDocument()
    expect(within(nav).queryByRole('link', { name: 'Analytics' })).not.toBeInTheDocument()
  })

  /**
   * @test
   * Signed-in users skip login, and "/" opens the dashboard.
   */
  it('sends signed-in users from / to their first module', async () => {
    signIn()
    const router = renderAt('/')

    expect(await screen.findByText('Welcome, Jordan')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/dashboard')
  })

  /**
   * @test
   * Signing out clears the user and goes back to login.
   */
  it('signs out', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    signIn()
    const router = renderAt('/dashboard')

    fireEvent.click(await screen.findByRole('button', { name: 'Account menu' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(useAuthStore.getState().user).toBeNull()
    expect(router.state.location.pathname).toBe('/login')
    expect(fetchMock).toHaveBeenCalledOnce()
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/logout$/),
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    )
  })

  /**
   * @test
   * Sign-out still completes locally when the logout request fails.
   */
  it('signs out even when the logout request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    signIn()
    const router = renderAt('/dashboard')

    fireEvent.click(await screen.findByRole('button', { name: 'Account menu' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(useAuthStore.getState().user).toBeNull()
    expect(router.state.location.pathname).toBe('/login')
  })

  /**
   * @test
   * Below lg the navigation is a drawer: opening it makes the page inert,
   * and Escape closes it and returns focus to the menu button.
   */
  it('opens and closes the navigation drawer on small screens', async () => {
    isDesktop = false
    signIn()
    renderAt('/dashboard')

    const menuButton = await screen.findByRole('button', { name: 'Open navigation' })
    fireEvent.click(menuButton)

    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('main')).toHaveAttribute('inert')
    expect(screen.getByRole('button', { name: 'Close navigation' })).toHaveFocus()

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('main')).not.toHaveAttribute('inert')
    expect(menuButton).toHaveFocus()
  })

  /**
   * @test
   * A navigation link opens its page, updates the header title and moves the active state.
   */
  it('navigates from the left nav', async () => {
    signIn()
    const router = renderAt('/dashboard')

    fireEvent.click(await screen.findByRole('link', { name: 'Run History' }))

    expect(await screen.findByRole('heading', { name: 'Run History' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/runs')
    expect(screen.getByRole('link', { name: 'Run History' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current')
  })

  /**
   * @test
   * Unknown URLs show the not-found page.
   */
  it('shows the not-found page for unknown URLs', async () => {
    renderAt('/does-not-exist')

    expect(await screen.findByText('Page not found')).toBeInTheDocument()
  })
})
