import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { fireEvent, render, screen } from '@testing-library/react'
import { routeTree } from '@/routeTree.gen'
import { useAuthStore } from '@/store/auth'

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
    useAuthStore.setState({ user: null })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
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
    const router = renderAt('/dashboard')

    fireEvent.change(await screen.findByLabelText(/Username/), { target: { value: 'Jordan' } })
    fireEvent.change(screen.getByLabelText(/^Password/), { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Overview' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/dashboard')
  })

  /**
   * @test
   * Signed-in users skip login, and "/" opens the dashboard.
   */
  it('sends signed-in users from / to the dashboard', async () => {
    useAuthStore.setState({ user: { name: 'Jordan' } })
    const router = renderAt('/')

    expect(await screen.findByText('Welcome, Jordan')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/dashboard')
  })

  /**
   * @test
   * Signing out clears the user and goes back to login.
   */
  it('signs out', async () => {
    useAuthStore.setState({ user: { name: 'Jordan' } })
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
    useAuthStore.setState({ user: { name: 'Jordan' } })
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
    useAuthStore.setState({ user: { name: 'Jordan' } })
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
