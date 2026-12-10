import { fireEvent, render, screen } from '@testing-library/react'
import TableToolbar from './TableToolbar'

describe('TableToolbar', () => {
  /** Base props for TableToolbar **/
  const baseProps = {
    searchValue: '',
    searchLabel: 'Search runs',
    searchPlaceholder: 'Search by run id…',
  }

  /**
   * @test
   * Renders the search input inside a search landmark.
   */
  it('renders a labelled search input', () => {
    render(<TableToolbar {...baseProps} onSearchChange={vi.fn()} />)
    expect(screen.getByRole('search')).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Search runs' })).toHaveAttribute(
      'placeholder',
      'Search by run id…',
    )
  })

  /**
   * @test
   * Calls onSearchChange with the typed text.
   */
  it('reports search changes', () => {
    const onSearchChange = vi.fn()
    render(<TableToolbar {...baseProps} onSearchChange={onSearchChange} />)
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'JOB-0001' } })
    expect(onSearchChange).toHaveBeenCalledWith('JOB-0001')
  })

  /**
   * @test
   * Renders any number of action controls on the right side.
   */
  it('renders actions', () => {
    render(
      <TableToolbar
        {...baseProps}
        onSearchChange={vi.fn()}
        actions={
          <>
            <button type="button">Status</button>
            <button type="button">Started by</button>
            <button type="button">Date</button>
          </>
        }
      />,
    )
    expect(screen.getAllByRole('button')).toHaveLength(3)
  })
})
