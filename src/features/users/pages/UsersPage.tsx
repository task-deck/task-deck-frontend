/**
 * Users module: the workspace's users in a DataTable (TanStack Table), loaded
 * page by page from GET /users. Role, status and pagination run on the server;
 * per-row actions and an "Invite user" dialog report outcomes with toasts.
 *
 * Search narrows the loaded page only: GET /users has no search parameter yet
 * (pass it through usersApi.listUsers once it does). It is filtered with
 * useDeferredValue so typing stays responsive, and only rows whose user
 * changed re-render after an action.
 *
 */

import clsx from 'clsx'
import { LoaderCircle, SearchX, TriangleAlert, UserPlus } from 'lucide-react'
import { useCallback, useDeferredValue, useMemo, useState } from 'react'
import Button from '@/components/Button'
import DataTable from '@/components/DataTable'
import Dropdown from '@/components/Dropdown'
import EmptyState from '@/components/EmptyState'
import Pagination from '@/components/Pagination'
import TableToolbar from '@/components/TableToolbar'
import { Lead } from '@/components/Typography'
import { usersStrings as strings } from '@/constants/strings'
import { getPageCount } from '@/utils/getPageCount'
import InviteUserModal from '../components/InviteUserModal'
import { createUserColumns, type UserRow } from '../components/usersColumns'
import { useUsers } from '../hooks/useUsers'
import type { WorkspaceUser } from '../types'
import { useRoleOptions } from '../hooks/useRoleOptions'
import { allRolesOption, statusFilterOptions } from '../userOptions'
import styles from './UsersPage.module.scss'

const DEFAULT_PAGE_SIZE = 10
/** The API allows up to 100 per page. */
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const

const getUserId = (user: UserRow) => user.id

const matchesQuery = (user: WorkspaceUser, query: string) =>
  user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query)

const loadingState = <EmptyState size="compact" icon={LoaderCircle} title={strings.loading} />

export default function UsersPage() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [inviteOpen, setInviteOpen] = useState(false)
  const deferredSearch = useDeferredValue(search)

  const {
    users,
    total,
    loadState,
    isRefreshing,
    errorMessage,
    pendingIds,
    reload,
    addUser,
    runAction,
  } = useUsers({ page, pageSize, role, status })

  // Starts loading the roles now, so the Invite dialog's dropdown is ready when opened.
  const { roles } = useRoleOptions()
  const roleFilterOptions = useMemo(() => [allRolesOption, ...roles], [roles])

  const columns = useMemo(() => createUserColumns(runAction), [runAction])

  // Role / status change the server query, so go back to page 1.
  // Search only narrows the loaded page, so it keeps the page.
  const handleRoleChange = useCallback((value: string) => {
    setRole(value)
    setPage(1)
  }, [])
  const handleStatusChange = useCallback((value: string) => {
    setStatus(value)
    setPage(1)
  }, [])
  const clearFilters = useCallback(() => {
    setSearch('')
    setRole('')
    setStatus('')
    setPage(1)
  }, [])

  const openInvite = useCallback(() => setInviteOpen(true), [])
  const closeInvite = useCallback(() => setInviteOpen(false), [])
  // Show the created user (the server's own response) at once, then re-sync with
  // the server: totals, and the row it pushes off the page. The API lists newest
  // first, so the new user is on page 1.
  const handleInvited = useCallback(
    (user: WorkspaceUser) => {
      addUser(user)
      if (page === 1) reload()
      else setPage(1)
    },
    [addUser, reload, page],
  )

  // The list shrank (e.g. users removed elsewhere) and this page is now past the
  // end: step back to the last page. Adjusting state during render is safe here,
  // React re-renders before painting.
  const pageCount = getPageCount(total, pageSize)
  if (loadState === 'ready' && !isRefreshing && page > pageCount) setPage(pageCount)

  const rows = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase()
    const visible = query ? users.filter((user) => matchesQuery(user, query)) : users
    if (pendingIds.size === 0) return visible
    // Only rows with a request in flight get a new object; the rest keep their identity.
    return visible.map((user): UserRow =>
      pendingIds.has(user.id) ? { ...user, pending: true } : user,
    )
  }, [users, deferredSearch, pendingIds])

  const hasFilters = Boolean(search || role || status)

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
          ) : (
            <Button startIcon={UserPlus} onClick={openInvite}>
              {strings.inviteUser}
            </Button>
          )
        }
      />
    )

  return (
    <section className={styles.page}>
      <Lead as="p" color="secondary" className={styles.lead}>
        {strings.lead}
      </Lead>

      {/* Above the table card, full width: search and filters fill the row, as in the design. */}
      <TableToolbar
        stretch
        searchValue={search}
        onSearchChange={setSearch}
        searchLabel={strings.searchLabel}
        searchPlaceholder={strings.searchPlaceholder}
        actions={
          <>
            <Dropdown
              aria-label={strings.roleFilter}
              options={roleFilterOptions}
              value={role}
              onChange={handleRoleChange}
            />
            <Dropdown
              aria-label={strings.statusFilter}
              options={statusFilterOptions}
              value={status}
              onChange={handleStatusChange}
            />
            <Button startIcon={UserPlus} onClick={openInvite}>
              {strings.inviteUser}
            </Button>
          </>
        }
      />

      {/* Dimmed and busy while the next page loads behind the current rows. */}
      <div aria-busy={isRefreshing} className={clsx(isRefreshing && styles.refreshing)}>
        <DataTable
          caption={strings.tableCaption}
          columns={columns}
          rows={loadState === 'ready' ? rows : []}
          getRowId={getUserId}
          emptyState={emptyState}
          footer={
            loadState === 'ready' && total > 0 ? (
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

      <InviteUserModal open={inviteOpen} onClose={closeInvite} onInvited={handleInvited} />
    </section>
  )
}
