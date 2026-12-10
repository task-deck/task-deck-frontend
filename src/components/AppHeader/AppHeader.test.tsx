import { RouterProvider } from '@tanstack/react-router'
import { fireEvent, render, screen } from '@testing-library/react'
import { createTestRouter } from '@/utils/createTestRouter'
import AppHeader, { type AppHeaderProps } from './AppHeader'

const trail = [{ label: 'Automations', to: '/dashboard' }, { label: 'Details' }] as const

/** Renders the header inside a router, because breadcrumbs use Link. */
const renderHeader = async (props: Partial<AppHeaderProps> = {}) => {
  const callbacks = {
    onThemeToggle: vi.fn(),
    onSignOut: vi.fn(),
    onNotificationsClick: vi.fn(),
  }
  const router = createTestRouter(() => (
    <AppHeader
      title="Automations"
      userName="Mara Chen"
      userRole="Business Manager"
      themeMode="light"
      {...callbacks}
      {...props}
    />
  ))
  render(<RouterProvider router={router} />)
  await screen.findByRole('banner')
  return callbacks
}

describe('AppHeader', () => {
  /**
   * @test
   * A top-level page has the title and no breadcrumbs.
   */
  it('shows the title on a top-level page', async () => {
    await renderHeader()

    expect(screen.getByRole('heading', { level: 1, name: 'Automations' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).not.toBeInTheDocument()
  })

  /**
   * @test
   * Inside a module the breadcrumbs show above the title; the actions stay.
   */
  it('shows breadcrumbs and the actions inside a module', async () => {
    await renderHeader({ title: 'Oracle EBS Report Automation', breadcrumbs: trail })

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Account menu' })).toBeInTheDocument()
  })

  /**
   * @test
   * The theme button names the mode it switches to.
   */
  it('toggles the theme', async () => {
    const { onThemeToggle } = await renderHeader({ themeMode: 'dark' })

    fireEvent.click(screen.getByRole('button', { name: 'Switch to light theme' }))

    expect(onThemeToggle).toHaveBeenCalledTimes(1)
  })

  /**
   * @test
   * Unread notifications are announced as well as shown by the dot.
   */
  it('announces unread notifications', async () => {
    const { onNotificationsClick } = await renderHeader({ hasUnreadNotifications: true })

    fireEvent.click(screen.getByRole('button', { name: 'Notifications, unread' }))

    expect(onNotificationsClick).toHaveBeenCalledTimes(1)
  })

  /**
   * @test
   * The account button shows the role and initials, and its panel can sign out.
   */
  it('opens the account menu and signs out', async () => {
    const { onSignOut } = await renderHeader()
    const accountButton = screen.getByRole('button', { name: 'Account menu' })

    expect(accountButton).toHaveTextContent('MC')
    expect(accountButton).toHaveTextContent('Business Manager')

    fireEvent.click(accountButton)
    expect(accountButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Mara Chen')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(onSignOut).toHaveBeenCalledTimes(1)
  })

  /**
   * @test
   * Without a role the account button falls back to the name.
   */
  it('shows the name when there is no role', async () => {
    await renderHeader({ userRole: undefined })

    expect(screen.getByRole('button', { name: 'Account menu' })).toHaveTextContent('Mara Chen')
  })

  /**
   * @test
   * Escape closes the panel and returns focus to the account button.
   */
  it('closes the account menu on Escape', async () => {
    await renderHeader()
    const accountButton = screen.getByRole('button', { name: 'Account menu' })

    fireEvent.click(accountButton)
    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()
    expect(accountButton).toHaveFocus()
  })

  /**
   * @test
   * Pressing outside closes the panel; pressing inside keeps it open.
   */
  it('closes the account menu on an outside press', async () => {
    await renderHeader()

    fireEvent.click(screen.getByRole('button', { name: 'Account menu' }))
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Sign out' }))
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument()

    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()
  })

  /**
   * @test
   * Native header props reach the element, and `leading` renders before the title.
   */
  it('forwards header props and renders leading content', async () => {
    await renderHeader({ inert: true, leading: <button>Open navigation</button> })

    expect(screen.getByRole('banner', { hidden: true })).toHaveAttribute('inert')
    expect(screen.getByText('Open navigation')).toBeInTheDocument()
  })
})
