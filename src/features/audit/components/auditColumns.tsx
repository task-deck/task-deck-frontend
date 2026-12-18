/**
 * TanStack column definitions for the Activity table. A module constant: the
 * table has no row actions, so the columns never need rebuilding.
 */

import { createDataTableColumnHelper } from '@/components/DataTable'
import DateTime from '@/components/DateTime'
import StatusIndicator, { type StatusTone } from '@/components/StatusIndicator'
import { MonoSmall } from '@/components/Typography'
import { auditStrings as strings } from '@/constants/strings'
import type { AuditEvent } from '../types'

const outcomeTones: Record<string, StatusTone> = {
  success: 'success',
  failure: 'danger',
  denied: 'warning',
}

const toneFor = (outcome: string): StatusTone =>
  Object.hasOwn(outcomeTones, outcome) ? outcomeTones[outcome] : 'neutral'

const column = createDataTableColumnHelper<AuditEvent>()

export const auditColumns = column.columns([
  // UTC from the API, shown in the user's timezone_display (local or UTC).
  column.accessor('createdAt', {
    header: strings.columns.when,
    meta: { width: '13%' },
    cell: (info) => <DateTime value={info.getValue()} />,
  }),
  column.accessor('actorEmail', {
    header: strings.columns.actor,
    meta: { width: '17%' },
    cell: (info) => info.getValue() || '—',
  }),
  // The label comes from the API; the code (e.g. "user.invited") is on hover.
  column.accessor('actionLabel', {
    header: strings.columns.activity,
    meta: { width: '20%' },
    cell: ({ getValue, row }) => <span title={row.original.action}>{getValue()}</span>,
  }),
  column.display({
    id: 'resource',
    header: strings.columns.resource,
    meta: { width: '17%' },
    cell: ({ row }) => {
      const { resourceType, resourceId } = row.original
      if (!resourceType && !resourceId) return '—'
      return (
        <>
          {resourceType}
          {resourceId && (
            <>
              {resourceType && ' '}
              <MonoSmall>{resourceId}</MonoSmall>
            </>
          )}
        </>
      )
    },
  }),
  column.accessor('outcome', {
    header: strings.columns.outcome,
    meta: { width: '9%' },
    cell: (info) => {
      const outcome = info.getValue()
      return outcome ? <StatusIndicator tone={toneFor(outcome)} label={outcome} /> : '—'
    },
  }),
  column.accessor('detail', {
    header: strings.columns.detail,
    meta: { width: '24%' },
    cell: (info) => info.getValue() || '—',
  }),
])
