import { fireEvent, render, screen } from '@testing-library/react'
import { getPageCount } from '@/utils/getPageCount'
import Pagination from './Pagination'

describe('Pagination', () => {
  /** Base props for Pagination **/
  const baseProps = {
    page: 1,
    pageSize: 10,
    totalItems: 16,
  }

  const getButton = (name: string) => screen.getByRole('button', { name })

  /**
   * @test
   * Shows the visible range and page count.
   */
  it('renders the range and page count', () => {
    render(<Pagination {...baseProps} onPageChange={vi.fn()} />)
    expect(screen.getByText('Showing 1–10 of 16')).toBeInTheDocument()
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
  })

  /**
   * @test
   * Disables Previous on the first page and Next on the last page.
   */
  it('disables buttons at the bounds', () => {
    const { rerender } = render(<Pagination {...baseProps} onPageChange={vi.fn()} />)
    expect(getButton('Previous')).toBeDisabled()
    expect(getButton('Next')).toBeEnabled()

    rerender(<Pagination {...baseProps} page={2} onPageChange={vi.fn()} />)
    expect(screen.getByText('Showing 11–16 of 16')).toBeInTheDocument()
    expect(getButton('Previous')).toBeEnabled()
    expect(getButton('Next')).toBeDisabled()
  })

  /**
   * @test
   * Previous and Next call onPageChange with the neighbouring page.
   */
  it('changes page', () => {
    const onPageChange = vi.fn()
    render(<Pagination {...baseProps} page={2} totalItems={40} onPageChange={onPageChange} />)
    fireEvent.click(getButton('Next'))
    expect(onPageChange).toHaveBeenLastCalledWith(3)
    fireEvent.click(getButton('Previous'))
    expect(onPageChange).toHaveBeenLastCalledWith(1)
  })

  /**
   * @test
   * Picking a page size reports it and jumps back to page 1.
   */
  it('changes page size', () => {
    const onPageChange = vi.fn()
    const onPageSizeChange = vi.fn()
    render(
      <Pagination
        {...baseProps}
        page={2}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />,
    )
    fireEvent.click(screen.getByRole('combobox', { name: 'Per page' }))
    fireEvent.click(screen.getByRole('option', { name: '25' }))
    expect(onPageSizeChange).toHaveBeenCalledWith(25)
    expect(onPageChange).toHaveBeenCalledWith(1)
  })

  /**
   * @test
   * Hides the page size picker without onPageSizeChange.
   */
  it('hides the page size picker by default', () => {
    render(<Pagination {...baseProps} onPageChange={vi.fn()} />)
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  /**
   * @test
   * Empty lists show zero items and a single page.
   */
  it('handles an empty list', () => {
    render(<Pagination {...baseProps} totalItems={0} onPageChange={vi.fn()} />)
    expect(screen.getByText('Showing 0 of 0')).toBeInTheDocument()
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument()
    expect(getPageCount(0, 10)).toBe(1)
  })
})
