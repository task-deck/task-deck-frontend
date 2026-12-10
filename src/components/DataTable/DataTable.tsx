/**
 * Data table built on TanStack Table (headless). TanStack builds the header and
 * row models from TanStack column definitions; this component owns the markup,
 * styles and accessibility. Rows are memoized, so filtering or paging only
 * re-renders rows whose data changed.
 * Pass `toolbar` (e.g. TableToolbar) and `footer` (e.g. Pagination) to render them
 * inside the table card.
 *
 * @example
 * ```tsx
 * import DataTable, { createDataTableColumnHelper } from '@/components/DataTable'
 * import { Mono } from '@/components/Typography'
 *
 * const column = createDataTableColumnHelper<Run>()
 * const columns = column.columns([
 *   column.accessor('id', { header: 'Run ID', cell: (info) => <Mono>{info.getValue()}</Mono> }),
 *   column.accessor('automation', { header: 'Automation', meta: { width: '30%' } }),
 *   column.accessor('startedBy', { header: 'Started by' }),
 * ])
 * const getRunId = (run: Run) => run.id
 *
 * export default function Runs({ runs }: { runs: Run[] }) {
 *   return <DataTable caption="Runs" columns={columns} rows={runs} getRowId={getRunId} />
 * }
 * ```
 */

import { FlexRender, useTable, type Row, type RowData } from '@tanstack/react-table'
import clsx from 'clsx'
import { memo, type ReactNode } from 'react'
import EmptyState from '@/components/EmptyState'
import { TableHeader } from '@/components/Typography'
import {
  dataTableFeatures,
  type DataTableColumnDef,
  type DataTableFeatures,
} from './dataTableColumns'
import styles from './DataTable.module.scss'

/**
 * Define the props available for the DataTable component.
 * Keep `columns` and `getRowId` stable (module constant or useMemo/useCallback):
 * TanStack rebuilds its models when they change and memoized rows re-render.
 */
interface DataTableProps<TRow extends RowData> {
  columns: readonly DataTableColumnDef<TRow>[]
  rows: readonly TRow[]
  /** Unique, stable id per row; used as the React key. */
  getRowId: (row: TRow) => string
  /** Accessible name of the table. Visually hidden. */
  caption: string
  /** Shown across all columns when `rows` is empty, usually an <EmptyState size="compact" />. */
  emptyState?: ReactNode
  /** Rendered above the table inside the card, e.g. <TableToolbar />. */
  toolbar?: ReactNode
  /** Rendered below the table inside the card, e.g. <Pagination />. */
  footer?: ReactNode
  className?: string
}

interface DataTableRowProps<TRow extends RowData> {
  row: Row<DataTableFeatures, TRow>
  /** Only used to invalidate the memoized row when the column definitions change. */
  columns: readonly DataTableColumnDef<TRow>[]
}

const alignClass = { left: undefined, center: styles.alignCenter, right: styles.alignRight }

const defaultEmptyState = (
  <EmptyState
    size="compact"
    title="No results found"
    description="There is nothing to show here yet."
  />
)

/**
 * TanStack creates new Row objects whenever `rows` changes, so compare the
 * underlying data instead. If row-level state features (selection, expanding)
 * are added later, include that state in this comparison.
 */
const DataTableRow = memo(
  function DataTableRow<TRow extends RowData>({ row }: DataTableRowProps<TRow>) {
    return (
      <tr className={styles.row}>
        {row.getAllCells().map((cell) => (
          <td
            key={cell.id}
            className={clsx(styles.cell, alignClass[cell.column.columnDef.meta?.align ?? 'left'])}
          >
            <FlexRender cell={cell} />
          </td>
        ))}
      </tr>
    )
  },
  (prev, next) => prev.row.original === next.row.original && prev.columns === next.columns,
) as <TRow extends RowData>(props: DataTableRowProps<TRow>) => ReactNode

function DataTable<TRow extends RowData>({
  columns,
  rows,
  getRowId,
  caption,
  emptyState = defaultEmptyState,
  toolbar,
  footer,
  className,
}: DataTableProps<TRow>) {
  const table = useTable({ features: dataTableFeatures, columns, data: rows, getRowId })
  const tableRows = table.getRowModel().rows
  const leafColumns = table.getAllLeafColumns()

  return (
    <div className={clsx(styles.card, className)}>
      {toolbar && <div className={styles.toolbar}>{toolbar}</div>}
      <div className={styles.scroll}>
        <table className={styles.table}>
          <caption className={styles.caption}>{caption}</caption>
          <colgroup>
            {leafColumns.map((column) => {
              const width = column.columnDef.meta?.width
              return <col key={column.id} style={width ? { width } : undefined} />
            })}
          </colgroup>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    colSpan={header.colSpan > 1 ? header.colSpan : undefined}
                    className={clsx(
                      styles.headerCell,
                      alignClass[header.column.columnDef.meta?.align ?? 'left'],
                    )}
                  >
                    {!header.isPlaceholder && (
                      <TableHeader color="secondary">
                        <FlexRender header={header} />
                      </TableHeader>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {tableRows.length === 0 ? (
              <tr>
                <td colSpan={leafColumns.length} className={styles.empty}>
                  {emptyState}
                </td>
              </tr>
            ) : (
              tableRows.map((row) => <DataTableRow key={row.id} row={row} columns={columns} />)
            )}
          </tbody>
        </table>
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  )
}

export default memo(DataTable) as typeof DataTable
