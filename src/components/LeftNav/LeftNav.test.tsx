import { RouterProvider } from '@tanstack/react-router'
import { fireEvent, render, screen } from '@testing-library/react'
import { Clock, LayoutGrid } from 'lucide-react'
import type { ComponentProps } from 'react'
import { brand } from '@/constants/strings'
import { createTestRouter } from '@/utils/createTestRouter'
import LeftNav from './LeftNav'
import styles from './LeftNav.module.scss'

const items = [
  { to: '/', label: 'Overview', icon: LayoutGrid },
  { to: '/dashboard', label: 'Run History', icon: Clock },
] as const

/** Renders the nav inside a router, because the items use Link. */
const renderNav = async (props: Partial<ComponentProps<typeof LeftNav>> = {}) => {
  const onClose = vi.fn()
  const router = createTestRouter(() => (
    <LeftNav
      items={items}
      workspaceName="Acme Manufacturing"
      userName="Morgan Chen"
      userRole="Business Manager"
      onClose={onClose}
      {...props}
    />
  ))
  render(<RouterProvider router={router} />)
  await screen.findByRole('navigation', { name: 'Main' })
  return { onClose }
}

describe('LeftNav', () => {
  /**
   * @test
   * Shows the brand, the workspace and the signed-in user.
   */
  it('renders the brand, workspace and user', async () => {
    await renderNav()

    expect(screen.getByText(brand.name)).toBeInTheDocument()
    expect(screen.getByText(brand.tagline)).toBeInTheDocument()
    expect(screen.getByText('Acme Manufacturing')).toBeInTheDocument()
    expect(screen.getByText('Morgan Chen')).toBeInTheDocument()
    expect(screen.getByText('Business Manager')).toBeInTheDocument()
    expect(screen.getByText('MC')).toBeInTheDocument()
  })

  /**
   * @test
   * Every item is a link, and only the current page is marked active.
   */
  it('renders the links and marks the active one', async () => {
    await renderNav()

    const overview = screen.getByRole('link', { name: 'Overview' })
    const history = screen.getByRole('link', { name: 'Run History' })
    expect(history).toHaveAttribute('href', '/dashboard')
    expect(overview).toHaveAttribute('aria-current', 'page')
    expect(overview).toHaveClass(styles.linkActive)
    expect(history).not.toHaveClass(styles.linkActive)
  })

  /**
   * @test
   * Without a role only the name shows.
   */
  it('leaves out a missing role', async () => {
    await renderNav({ userRole: undefined })

    expect(screen.queryByText('Business Manager')).not.toBeInTheDocument()
  })

  /**
   * @test
   * Opening moves focus into the drawer, and Escape asks to close it.
   */
  it('focuses the close button when opened and closes on Escape', async () => {
    const { onClose } = await renderNav({ open: true })

    expect(screen.getByRole('button', { name: 'Close navigation' })).toHaveFocus()
    expect(screen.getByRole('complementary')).toHaveClass(styles.navOpen)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  /**
   * @test
   * While closed, Escape belongs to the rest of the page.
   */
  it('ignores Escape while closed', async () => {
    const { onClose } = await renderNav()

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(onClose).not.toHaveBeenCalled()
  })

  /**
   * @test
   * The close button, the overlay and a link all close the drawer.
   */
  it('closes from the button, overlay and links', async () => {
    const { onClose } = await renderNav({ open: true })

    fireEvent.click(screen.getByRole('button', { name: 'Close navigation' }))
    fireEvent.click(document.querySelector(`.${styles.overlay}`)!)
    fireEvent.click(screen.getByRole('link', { name: 'Overview' }))

    expect(onClose).toHaveBeenCalledTimes(3)
  })
})
