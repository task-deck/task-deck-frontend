import { render, screen, within } from '@testing-library/react'
import DataTable from './DataTable'
import { createDataTableColumnHelper } from './dataTableColumns'

interface Run {
  id: string
  automation: string
  startedBy: string
}

describe('DataTable', () => {
  /** Base props for DataTable **/
  const column = createDataTableColumnHelper<Run>()
  const columns = column.columns([
    column.accessor('id', { header: 'Run ID' }),
    column.accessor('automation', { header: 'Automation', meta: { align: 'right' } }),
    column.display({
      id: 'details',
      header: 'Actions',
      cell: ({ row }) => <a href={`/runs/${row.original.id}`}>Details</a>,
    }),
  ])
  const baseProps = {
    caption: 'Runs',
    columns,
    rows: [
      { id: 'JOB-1', automation: 'HR Timesheet Export', startedBy: 'Manual' },
      { id: 'JOB-2', automation: 'AP Invoice Intake', startedBy: 'Scheduled' },
    ],
    getRowId: (run: Run) => run.id,
  }

  /**
   * @test
   * Renders a header cell per column and a row per item.
   */
  it('renders headers and rows', () => {
    render(<DataTable {...baseProps} />)
    expect(screen.getByRole('table', { name: 'Runs' })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual([
      'Run ID',
      'Automation',
      'Actions',
    ])
    // Header row + 2 body rows
    expect(screen.getAllByRole('row')).toHaveLength(3)
  })

  /**
   * @test
   * Accessor columns show the field value; `cell` renders custom content.
   */
  it('renders field values and custom cells', () => {
    render(<DataTable {...baseProps} />)
    const firstRow = screen.getAllByRole('row')[1]
    expect(within(firstRow).getByText('HR Timesheet Export')).toBeInTheDocument()
    expect(within(firstRow).getByRole('link', { name: 'Details' })).toHaveAttribute(
      'href',
      '/runs/JOB-1',
    )
  })

  /**
   * @test
   * Applies `meta.align` to the header and body cells.
   */
  it('aligns cells from column meta', () => {
    render(<DataTable {...baseProps} />)
    const header = screen.getByRole('columnheader', { name: 'Automation' })
    const cell = screen.getByRole('cell', { name: 'HR Timesheet Export' })
    expect(header.className).toMatch(/alignRight/)
    expect(cell.className).toMatch(/alignRight/)
  })

  /**
   * @test
   * Shows the default EmptyState across all columns when there are no rows.
   */
  it('renders the default empty state', () => {
    render(<DataTable {...baseProps} rows={[]} />)
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('No results found')
    expect(status.closest('td')).toHaveAttribute('colspan', '3')
  })

  /**
   * @test
   * Renders a custom empty state when given.
   */
  it('renders a custom empty state', () => {
    render(<DataTable {...baseProps} rows={[]} emptyState={<p>No runs match</p>} />)
    expect(screen.getByText('No runs match')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  /**
   * @test
   * Renders toolbar content inside the card.
   */
  it('renders the toolbar', () => {
    render(<DataTable {...baseProps} toolbar={<div role="search" />} />)
    expect(screen.getByRole('search')).toBeInTheDocument()
  })

  /**
   * @test
   * Renders footer content inside the card.
   */
  it('renders the footer', () => {
    render(<DataTable {...baseProps} footer={<nav aria-label="Pagination" />} />)
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument()
  })
})
