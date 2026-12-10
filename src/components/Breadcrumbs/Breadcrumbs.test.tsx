import { RouterProvider } from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { createTestRouter } from '@/utils/createTestRouter'
import Breadcrumbs from './Breadcrumbs'

/** Renders inside a router, because the items use Link. */
const renderBreadcrumbs = async (props: ComponentProps<typeof Breadcrumbs>) => {
  const router = createTestRouter(() => (
    <main>
      <Breadcrumbs {...props} />
    </main>
  ))
  render(<RouterProvider router={router} />)
  await screen.findByRole('main')
}

describe('Breadcrumbs', () => {
  /**
   * @test
   * Earlier items are links and the last one is the current page, in order.
   */
  it('links earlier items and marks the current page', async () => {
    await renderBreadcrumbs({
      items: [
        { label: 'Automations', to: '/dashboard' },
        { label: 'Oracle EBS', to: '/dashboard' },
        { label: 'Details' },
      ],
    })

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Automations',
      'Oracle EBS',
      'Details',
    ])
    expect(screen.getByRole('link', { name: 'Automations' })).toHaveAttribute('href', '/dashboard')
    expect(screen.getByText('Details')).toHaveAttribute('aria-current', 'page')
  })

  /**
   * @test
   * The last item is the current page even when it has a link target.
   */
  it('never links the current page', async () => {
    await renderBreadcrumbs({ items: [{ label: 'Details', to: '/dashboard' }] })

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  /**
   * @test
   * An item without a target in the middle of the trail stays plain text.
   */
  it('renders items without a target as text', async () => {
    await renderBreadcrumbs({ items: [{ label: 'Reports' }, { label: 'Details' }] })

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText('Reports')).not.toHaveAttribute('aria-current')
  })

  /**
   * @test
   * An empty trail renders nothing, not an empty landmark.
   */
  it('renders nothing without items', async () => {
    await renderBreadcrumbs({ items: [] })

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  /**
   * @test
   * A custom class goes on the root element.
   */
  it('applies a custom class', async () => {
    await renderBreadcrumbs({ items: [{ label: 'Details' }], className: 'custom' })

    expect(screen.getByRole('navigation')).toHaveClass('custom')
  })
})
