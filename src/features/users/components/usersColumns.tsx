/**
 * TanStack column definitions for the Users table.
 * Built once per `onAction` (keep it stable), so rows only re-render when
 * their own user object changes.
 *
 */

import { createDataTableColumnHelper } from '@/components/DataTable'
import StatusIndicator, { type StatusTone } from '@/components/StatusIndicator'
import { MonoSmall } from '@/components/Typography'
import { usersStrings as strings } from '@/constants/strings'
import { formatDateTime } from '@/utils/formatDateTime'
import type { UserAction, UserStatus, WorkspaceUser } from '../types'
import UserRowActions from './UserRowActions'
import actionStyles from './UserRowActions.module.scss'

/** A user plus UI-only state; `pending` is set only on rows with a request in flight. */
export type UserRow = WorkspaceUser & { pending?: boolean }

const statusTones: Record<UserStatus, StatusTone> = {
  active: 'success',
  invited: 'warning',
  deactivated: 'neutral',
}

const isKnownStatus = (status: string): status is UserStatus => Object.hasOwn(statusTones, status)

/** A status the frontend doesn't know yet still shows, as neutral text ("on_leave" → "On leave"). */
const statusDisplay = (status: string): { tone: StatusTone; label: string } =>
  isKnownStatus(status)
    ? { tone: statusTones[status], label: strings.statusLabels[status] }
    : {
        tone: 'neutral',
        label: (status.charAt(0).toUpperCase() + status.slice(1)).replace(/_/g, ' '),
      }

const column = createDataTableColumnHelper<UserRow>()

export const createUserColumns = (onAction: (action: UserAction, user: WorkspaceUser) => void) =>
  column.columns([
    column.accessor('name', { header: strings.columns.name, meta: { width: '15%' } }),
    column.accessor('email', {
      header: strings.columns.email,
      meta: { width: '23%' },
      cell: (info) => <MonoSmall>{info.getValue()}</MonoSmall>,
    }),
    // The label comes from the API, so new roles display without a frontend change.
    column.accessor('roleLabel', { header: strings.columns.role, meta: { width: '15%' } }),
    column.accessor('status', {
      header: strings.columns.status,
      meta: { width: '12%' },
      cell: (info) => <StatusIndicator {...statusDisplay(info.getValue())} />,
    }),
    column.accessor('lastLoginAt', {
      header: strings.columns.lastLogin,
      meta: { width: '15%' },
      cell: (info) => formatDateTime(info.getValue()),
    }),
    column.display({
      id: 'actions',
      header: () => <span className={actionStyles.srOnly}>{strings.columns.actions}</span>,
      meta: { width: '20%' },
      cell: ({ row }) => (
        <UserRowActions user={row.original} pending={!!row.original.pending} onAction={onAction} />
      ),
    }),
  ])
