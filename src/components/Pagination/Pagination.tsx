/**
 * Pagination bar: "Showing x–y of n", an optional page size picker and
 * Previous / Next buttons. Fully controlled; pages are 1-based. Changing the
 * page size also jumps back to page 1.
 *
 * @example
 * ```tsx
 * import Pagination from '@/components/Pagination'
 *
 * export default function RunsFooter({ total }: { total: number }) {
 *   const [page, setPage] = useState(1)
 *   const [pageSize, setPageSize] = useState(10)
 *   return (
 *     <Pagination
 *       page={page}
 *       pageSize={pageSize}
 *       totalItems={total}
 *       onPageChange={setPage}
 *       onPageSizeChange={setPageSize}
 *     />
 *   )
 * }
 * ```
 */

import clsx from 'clsx'
import { memo, useCallback, useId, useMemo } from 'react'
import Dropdown from '@/components/Dropdown'
import { Mono } from '@/components/Typography'
import { getPageCount } from '@/utils/getPageCount'
import styles from './Pagination.module.scss'

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50] as const

/**
 * Define the props available for the Pagination component.
 * Pass stable callbacks (e.g. useState setters) so memo can skip re-renders.
 */
interface PaginationProps {
  /** Current page, starting at 1. */
  page: number
  pageSize: number
  totalItems: number
  onPageChange: (page: number) => void
  /** Shows the "Per page" picker when provided. */
  onPageSizeChange?: (pageSize: number) => void
  pageSizeOptions?: readonly number[]
  className?: string
}

function Pagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  className,
}: PaginationProps) {
  const pageSizeId = useId()
  const pageCount = getPageCount(totalItems, pageSize)
  const currentPage = Math.min(Math.max(page, 1), pageCount)
  const firstItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const lastItem = Math.min(currentPage * pageSize, totalItems)

  // Stable options and handler keep the memoized Dropdown from re-rendering on every page change.
  const sizeOptions = useMemo(
    () => pageSizeOptions.map((size) => ({ value: String(size), label: String(size) })),
    [pageSizeOptions],
  )

  const handlePageSizeChange = useCallback(
    (value: string) => {
      onPageSizeChange?.(Number(value))
      onPageChange(1)
    },
    [onPageSizeChange, onPageChange],
  )

  return (
    <nav aria-label="Pagination" className={clsx(styles.pagination, className)}>
      <div className={styles.summary}>
        <Mono color="secondary" aria-live="polite">
          Showing {firstItem === lastItem ? firstItem : `${firstItem}–${lastItem}`} of {totalItems}
        </Mono>
        {onPageSizeChange && (
          <div className={styles.pageSize}>
            <Mono as="label" htmlFor={pageSizeId} color="secondary">
              Per page
            </Mono>
            <Dropdown
              id={pageSizeId}
              aria-label="Per page"
              className={styles.pageSizeDropdown}
              options={sizeOptions}
              value={String(pageSize)}
              onChange={handlePageSizeChange}
            />
          </div>
        )}
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </button>
        <Mono color="secondary">
          Page {currentPage} of {pageCount}
        </Mono>
        <button
          type="button"
          className={styles.button}
          disabled={currentPage >= pageCount}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </button>
      </div>
    </nav>
  )
}

export default memo(Pagination)
