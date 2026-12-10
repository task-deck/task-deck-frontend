import { render, screen } from '@testing-library/react'
import { SearchX } from 'lucide-react'
import EmptyState from './EmptyState'

describe('EmptyState', () => {
  /** Base props for EmptyState **/
  const baseProps = {
    title: 'No runs found',
  }

  /**
   * @test
   * Renders the title in a status region with a decorative icon.
   */
  it('renders the title and icon', () => {
    const { container } = render(<EmptyState {...baseProps} />)
    expect(screen.getByRole('status')).toHaveTextContent('No runs found')
    expect(container.querySelector('[aria-hidden="true"] svg')).toBeInTheDocument()
  })

  /**
   * @test
   * Renders the description and action when given.
   */
  it('renders description and action', () => {
    render(
      <EmptyState
        {...baseProps}
        icon={SearchX}
        description="Try a different search."
        action={<button type="button">Clear filters</button>}
      />,
    )
    expect(screen.getByText('Try a different search.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument()
  })

  /**
   * @test
   * Leaves out the description and action when not given.
   */
  it('renders only the title by default', () => {
    render(<EmptyState {...baseProps} />)
    expect(screen.getByRole('status').textContent).toBe('No runs found')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
