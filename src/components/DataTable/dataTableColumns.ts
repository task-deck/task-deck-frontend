/**
 * TanStack Table setup shared by every DataTable: the feature set and a typed
 * column helper. Columns built with `createDataTableColumnHelper` get
 * autocomplete for row fields and for the `meta` options below.
 *
 */

import {
  createColumnHelper,
  tableFeatures,
  type ColumnDef,
  type RowData,
} from '@tanstack/react-table'

/** Per-column layout options, set on a column definition as `meta`. */
export interface DataTableColumnMeta {
  align?: 'left' | 'center' | 'right'
  /** Any CSS width, e.g. '18%' or '8rem'. */
  width?: string
}

/**
 * Core features only (no sorting/filtering row models): filtering and paging
 * happen outside the table so the same component works for client and server data.
 * Add features here (e.g. rowSortingFeature) when a table needs them.
 */
export const dataTableFeatures = tableFeatures({
  columnMeta: {} as DataTableColumnMeta,
})

export type DataTableFeatures = typeof dataTableFeatures

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each column has its own value type
export type DataTableColumnDef<Row extends RowData> = ColumnDef<DataTableFeatures, Row, any>

export const createDataTableColumnHelper = <Row extends RowData>() =>
  createColumnHelper<DataTableFeatures, Row>()
