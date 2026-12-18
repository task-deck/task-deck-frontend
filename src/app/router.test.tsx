import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { resetSessionCheck } from '@/app/session'
import { routeTree } from '@/routeTree.gen'
import { useAuthStore, type AppModule, type AuthSession } from '@/store/auth'

const module = (id: string, label: string, path: string, icon: string): AppModule => ({
  id,
  label,
  path,
  icon,
})

/** The modules of a Business User, as GET /auth/me sends them. */
const employeeModules = [
  module('overview', 'Overview', '/overview', 'grid'),
  module('automations', 'Automations', '/automations', 'automation'),
  module('history', 'Run History', '/history', 'clock'),
  module('reports', 'Reports & Results', '/reports', 'file-text'),
  module('schedules', 'Schedules', '/schedules', 'calendar'),
  module('account', 'Account', '/account', 'user'),
]

/** Every module, in the order the API sends them for a Workflow Admin. */
const adminModules = [
  module('overview', 'Overview', '/overview', 'grid'),
  module('automations', 'Automations', '/automations', 'automation'),
  module('history', 'Run History', '/history', 'clock'),
  module('analytics', 'Analytics', '/analytics', 'bar-chart'),
  module('reports', 'Reports & Results', '/reports', 'file-text'),
  module('schedules', 'Schedules', '/schedules', 'calendar'),
  module('health', 'Health', '/health', 'pulse'),
  module('incidents', 'Service status', '/incidents', 'alert-triangle'),
  module('users', 'Users', '/users', 'users'),
  module('admin', 'Administration', '/admin', 'settings'),
  module('audit', 'Activity', '/audit', 'file-list'),
  module('account', 'Account', '/account', 'user'),
]

const session: AuthSession = {
  user: {
    id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    username: 'jordan.lee',
    email: 'jordan.lee@acme.com',
    displayName: 'Jordan',
    role: 'employee',
    roleLabel: 'Business User',
    scope: 'personal',
    timezoneDisplay: 'local',
  },
  modules: employeeModules,
}

/** A login or /auth/me response body, as the API sends it (snake_case). */
const sessionResponse = (modules: readonly AppModule[] = session.modules) => ({
  user: {
    id: session.user.id,
    username: session.user.username,
    email: session.user.email,
    display_name: session.user.displayName,
    role: session.user.role,
    role_label: session.user.roleLabel,
    scope: session.user.scope,
    timezone_display: session.user.timezoneDisplay,
  },
  modules,
})

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const unauthorized = () => jsonResponse({ detail: 'Could not validate credentials' }, 401)

type ApiRoutes = Record<string, (init?: RequestInit) => Response | Promise<Response>>

/**
 * Fakes the API by path suffix. By default GET /auth/me answers with whatever
 * session is stored (401 when none), so stored sessions stay valid, and
 * /auth/refresh fails.
 */
const mockApi = (routes: ApiRoutes = {}) => {
  const all: ApiRoutes = {
    '/auth/me': () => {
      const { user, modules } = useAuthStore.getState()
      return user ? jsonResponse(sessionResponse(modules)) : unauthorized()
    },
    '/auth/refresh': unauthorized,
    ...routes,
  }
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    const path = Object.keys(all).find((suffix) => url.endsWith(suffix))
    return path ? all[path](init) : jsonResponse({ detail: 'Not found' }, 404)
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const calledPaths = (fetchMock: ReturnType<typeof mockApi>) =>
  fetchMock.mock.calls.map(([input]) => new URL(String(input), 'http://app').pathname)

const signIn = (modules: readonly AppModule[] = session.modules) =>
  useAuthStore.getState().setSession({ ...session, modules })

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

const navLinks = async () =>
  within(await screen.findByRole('navigation', { name: 'Main' }))
    .getAllByRole('link')
    .map((link) => link.textContent)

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
    // Each test is a fresh page load: /auth/me runs again.
    resetSessionCheck()
    mockApi()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  /**
   * @test
   * Signed-out users (no stored session, /auth/me 401) are sent to login,
   * remembering where they were going.
   */
  it('redirects signed-out users to login', async () => {
    const router = renderAt('/overview?tab=runs')

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.search).toEqual({ redirect: '/overview?tab=runs' })
  })

  /**
   * @test
   * Signing in returns the user to the page they asked for, and keeps the
   * modules exactly as the API sent them (malformed paths dropped).
   */
  it('returns to the requested page after sign-in', async () => {
    const fetchMock = mockApi({
      '/auth/login': () =>
        jsonResponse({
          access_token: 'access',
          refresh_token: 'refresh',
          token_type: 'bearer',
          ...sessionResponse([
            ...employeeModules,
            module('evil', 'Elsewhere', 'https://evil.example', 'grid'),
          ]),
        }),
    })
    const router = renderAt('/overview')

    fireEvent.change(await screen.findByLabelText(/Username/), {
      target: { value: ' jordan.lee ' },
    })
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Overview' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/overview')
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/login$/),
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({ username: 'jordan.lee', password: 'secret' }),
      }),
    )
    // Tokens live in httpOnly cookies; only the profile and valid modules are kept.
    expect(useAuthStore.getState()).toMatchObject(session)
    expect(localStorage.getItem('auth')).not.toContain('access')
  })

  /**
   * @test
   * A rejected sign-in shows an error and stays on the login page.
   */
  it('shows an error when the credentials are rejected', async () => {
    mockApi({ '/auth/login': () => jsonResponse({ detail: 'Invalid credentials' }, 401) })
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

    renderAt('/overview')
    const nav = await screen.findByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Run History' })).toBeInTheDocument()
    expect(within(nav).queryByRole('link', { name: 'Analytics' })).not.toBeInTheDocument()
  })

  /**
   * @test
   * Signed-in users go from "/" to the first module the backend listed.
   */
  it('sends signed-in users from / to their first module', async () => {
    signIn()
    const router = renderAt('/')

    expect(await screen.findByText('Welcome, Jordan')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/overview')
  })

  /**
   * @test
   * Signing out clears the user and goes back to login.
   */
  it('signs out', async () => {
    const fetchMock = mockApi({ '/auth/logout': () => new Response(null, { status: 204 }) })
    signIn()
    const router = renderAt('/overview')

    fireEvent.click(await screen.findByRole('button', { name: 'Account menu' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(useAuthStore.getState().user).toBeNull()
    expect(router.state.location.pathname).toBe('/login')
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/logout$/),
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    )
  })

  /**
   * @test
   * Sign-out still completes locally when the logout request fails, and a
   * network error on /auth/me doesn't sign anyone out.
   */
  it('signs out even when the logout request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    signIn()
    const router = renderAt('/overview')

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
    renderAt('/overview')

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
   * A navigation link opens its page, the header shows the module's label from
   * the API, and the active state moves.
   */
  it('navigates from the left nav', async () => {
    signIn()
    const router = renderAt('/overview')

    fireEvent.click(await screen.findByRole('link', { name: 'Run History' }))

    expect(await screen.findByRole('heading', { name: 'Run History' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/history')
    expect(screen.getByRole('link', { name: 'Run History' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current')
  })

  /**
   * @test
   * The nav shows the backend's modules in the backend's order, with its labels.
   */
  it('shows every admin module in the order the API sends', async () => {
    signIn(adminModules)
    const router = renderAt('/overview')

    expect(await navLinks()).toEqual(adminModules.map(({ label }) => label))

    fireEvent.click(screen.getByRole('link', { name: 'Administration' }))
    expect(await screen.findByRole('heading', { name: 'Administration' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/admin')
  })

  /**
   * @test
   * A module the frontend has never seen gets a nav entry (generic icon) and a
   * "Coming soon" page, with no frontend change.
   */
  it('handles a new module from the backend without frontend changes', async () => {
    signIn([...employeeModules, module('billing', 'Billing', '/billing', 'credit-card')])
    const router = renderAt('/overview')

    const nav = await screen.findByRole('navigation', { name: 'Main' })
    const billing = within(nav).getByRole('link', { name: 'Billing' })
    expect(billing.querySelector('svg')).toBeInTheDocument()

    fireEvent.click(billing)
    expect(await screen.findByRole('heading', { name: 'Billing' })).toBeInTheDocument()
    // The page itself is lazily loaded, so it can arrive after the header title.
    expect(await screen.findByText('Coming soon')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/billing')
  })

  /**
   * @test
   * With no stored session but a valid cookie, /auth/me restores it: no sign-in needed.
   */
  it('restores the session from /auth/me', async () => {
    const fetchMock = mockApi({ '/auth/me': () => jsonResponse(sessionResponse()) })
    const router = renderAt('/overview')

    expect(await screen.findByText('Welcome, Jordan')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/overview')
    expect(useAuthStore.getState().modules).toEqual(employeeModules)
    expect(calledPaths(fetchMock)).toEqual(['/auth/me'])
  })

  /**
   * @test
   * /auth/me refreshes stored modules once per page load: a module granted since
   * the last visit opens, and the nav picks it up.
   */
  it('refreshes the stored modules from /auth/me', async () => {
    signIn(employeeModules) // stored before "users" was granted
    const fetchMock = mockApi({
      '/auth/me': () =>
        jsonResponse(
          sessionResponse([...employeeModules, module('users', 'Users', '/users', 'users')]),
        ),
    })
    renderAt('/users')

    expect(await screen.findByRole('heading', { name: 'Users' })).toBeInTheDocument()
    expect(
      within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Users' }),
    ).toBeInTheDocument()

    // Later navigations in the same page load don't call /auth/me again.
    fireEvent.click(screen.getByRole('link', { name: 'Overview' }))
    await screen.findByText('Welcome, Jordan')
    await waitFor(() =>
      expect(calledPaths(fetchMock).filter((path) => path === '/auth/me')).toHaveLength(1),
    )
  })

  /**
   * @test
   * Unknown URLs show the not-found page for signed-in users.
   */
  it('shows the not-found page for unknown URLs', async () => {
    signIn()
    renderAt('/does-not-exist')

    expect(await screen.findByText('Page not found')).toBeInTheDocument()
  })
})
