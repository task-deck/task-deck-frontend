/**
 * Toolbar above a list or table: a search input on the left and an `actions` slot
 * on the right for any controls (Dropdowns, date pickers, toggles, buttons, ...).
 * The search input is controlled; action controls manage their own state.
 * Responds to its own width: when wide, everything stays on one row (controls shrink,
 * then wrap to the next line); when narrow, search takes a full row and actions wrap below.
 * The bar never scrolls, so Dropdown option lists inside it are not clipped.
 *
 * Pass it to DataTable's `toolbar` prop to render it inside the table card.
 * For expensive filtering, pass the raw value here and filter with
 * `useDeferredValue(search)` so typing stays responsive.
 *
 * @example
 * ```tsx
 * import Dropdown from '@/components/Dropdown'
 * import TableToolbar from '@/components/TableToolbar'
 *
 * export default function RunFilters() {
 *   const [search, setSearch] = useState('')
 *   const [status, setStatus] = useState('')
 *   return (
 *     <TableToolbar
 *       searchValue={search}
 *       onSearchChange={setSearch}
 *       searchPlaceholder="Search runs…"
 *       actions={
 *         <Dropdown aria-label="Status" options={statusOptions} value={status} onChange={setStatus} />
 *       }
 *     />
 *   )
 * }
 * ```
 */

import clsx from 'clsx'
import { memo, type ChangeEvent, type ReactNode, type Ref } from 'react'
import styles from './TableToolbar.module.scss'

/**
 * Define the props available for the TableToolbar component.
 * Pass a stable `onSearchChange` (e.g. a useState setter) so memo can skip re-renders.
 */
interface TableToolbarProps {
  searchValue: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  /** Accessible name of the search input. */
  searchLabel?: string
  /** Controls rendered on the right side, e.g. one or more Dropdowns. */
  actions?: ReactNode
  /**
   * Make the search and the action controls fill the whole row (search a little
   * wider than each control); buttons keep their natural size.
   * By default, controls keep a fixed width and sit at the right.
   */
  stretch?: boolean
  className?: string
  searchRef?: Ref<HTMLInputElement>
}

function TableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search…',
  searchLabel = 'Search',
  actions,
  stretch,
  className,
  searchRef,
}: TableToolbarProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => onSearchChange(event.target.value)

  return (
    <div role="search" className={clsx(styles.toolbar, stretch && styles.stretch, className)}>
      <div className={styles.bar}>
        <input
          ref={searchRef}
          type="search"
          className={styles.search}
          value={searchValue}
          placeholder={searchPlaceholder}
          aria-label={searchLabel}
          onChange={handleChange}
        />
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </div>
  )
}

export default memo(TableToolbar)
