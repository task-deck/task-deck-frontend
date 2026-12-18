/**
 * Activity module: everything that happened in the workspace, newest first,
 * loaded page by page from GET /audit. Search, filters and pagination all run
 * on the server; search is debounced so typing doesn't send a request per key.
 * The Activity type and Outcome options come from GET /audit/filters (cached
 * for the session); their values are sent as `category` / `outcome`.
 */

import clsx from 'clsx'
import { LoaderCircle, SearchX, TriangleAlert } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import Button from '@/components/Button'
import DataTable from '@/components/DataTable'
import Dropdown from '@/components/Dropdown'
import EmptyState from '@/components/EmptyState'
import Pagination from '@/components/Pagination'
import TableToolbar from '@/components/TableToolbar'
import { Caption, Lead } from '@/components/Typography'
import { auditStrings as strings } from '@/constants/strings'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { getPageCount } from '@/utils/getPageCount'
import { auditColumns } from '../components/auditColumns'
import { useAuditEvents } from '../hooks/useAuditEvents'
import { useAuditFilterOptions } from '../hooks/useAuditFilterOptions'
import type { AuditEvent } from '../types'
import styles from './AuditPage.module.scss'

const DEFAULT_PAGE_SIZE = 10
/** The API allows up to 100 per page. */
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const
const SEARCH_DEBOUNCE_MS = 300

const getEventId = (event: AuditEvent) => event.id

const loadingState = <EmptyState size="compact" icon={LoaderCircle} title={strings.loading} />

export default function AuditPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [outcome, setOutcome] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  // A new search is a new query: back to page 1 (and so a fresh snapshot).
  // Adjusting state during render is safe here, React re-renders before painting.
  const q = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS)
  const [appliedQ, setAppliedQ] = useState(q)
  if (q !== appliedQ) {
    setAppliedQ(q)
    setPage(1)
  }

  const { activityTypes, outcomes } = useAuditFilterOptions()
  const { events, total, loadState, isRefreshing, errorMessage, reload } = useAuditEvents({
    page,
    pageSize,
    q,
    category,
    outcome,
  })

  const handleCategoryChange = useCallback((value: string) => {
    setCategory(value)
    setPage(1)
  }, [])
  const handleOutcomeChange = useCallback((value: string) => {
    setOutcome(value)
    setPage(1)
  }, [])
  const clearFilters = useCallback(() => {
    setSearch('')
    setCategory('')
    setOutcome('')
    setPage(1)
  }, [])

  // Passed to TableToolbar as its `actions` slot. Memoized so the memoized
  // toolbar skips re-rendering when only the page or the loaded rows change.
  const filterControls = useMemo(
    () => (
      <>
        <Dropdown
          aria-label={strings.categoryFilter}
          options={activityTypes}
          value={category}
          onChange={handleCategoryChange}
        />
        <Dropdown
          aria-label={strings.outcomeFilter}
          options={outcomes}
          value={outcome}
          onChange={handleOutcomeChange}
        />
      </>
    ),
    [activityTypes, outcomes, category, outcome, handleCategoryChange, handleOutcomeChange],
  )

  // The list shrank and this page is now past the end: step back to the last page.
  const pageCount = getPageCount(total, pageSize)
  if (loadState === 'ready' && !isRefreshing && page > pageCount) setPage(pageCount)

  const hasFilters = Boolean(search || category || outcome)
  const hasRows = loadState === 'ready' && total > 0

  const emptyState =
    loadState === 'loading' ? (
      loadingState
    ) : loadState === 'error' ? (
      <EmptyState
        size="compact"
        icon={TriangleAlert}
        title={strings.loadError.title}
        description={errorMessage}
        action={
          <Button variant="secondary" onClick={reload}>
            {strings.loadError.retry}
          </Button>
        }
      />
    ) : (
      <EmptyState
        size="compact"
        icon={SearchX}
        title={strings.empty.title}
        description={strings.empty.description}
        action={
          hasFilters ? (
            <Button variant="secondary" onClick={clearFilters}>
              {strings.empty.clearFilters}
            </Button>
          ) : undefined
        }
      />
    )

  return (
    <section className={styles.page}>
      <Lead as="p" color="secondary" className={styles.lead}>
        {strings.lead}
      </Lead>

      <TableToolbar
        stretch
        searchValue={search}
        onSearchChange={setSearch}
        searchLabel={strings.searchLabel}
        searchPlaceholder={strings.searchPlaceholder}
        actions={filterControls}
      />

      {/* Dimmed and busy while the next page loads behind the current rows. */}
      <div aria-busy={isRefreshing} className={clsx(isRefreshing && styles.refreshing)}>
        <DataTable
          caption={strings.tableCaption}
          columns={auditColumns}
          rows={loadState === 'ready' ? events : []}
          getRowId={getEventId}
          emptyState={emptyState}
          footer={
            hasRows ? (
              <Pagination
                page={page}
                pageSize={pageSize}
                totalItems={total}
                pageSizeOptions={PAGE_SIZE_OPTIONS}
                onPageChange={setPage}
                onPageSizeChange={setPageSize}
              />
            ) : undefined
          }
        />
      </div>

      {hasRows && (
        <Caption as="p" color="secondary" className={styles.hint}>
          {strings.hint}
        </Caption>
      )}
    </section>
  )
}
