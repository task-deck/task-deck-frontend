import type { DropdownOption } from '@/components/Dropdown'

/** One activity entry from GET /audit. Times are ISO date-times in UTC. */
export interface AuditEvent {
  id: string
  createdAt: string
  actorEmail: string | null
  /** Code, e.g. "user.invited". */
  action: string
  /** Business-language label from the API, e.g. "User invited to the organization". */
  actionLabel: string
  resourceType: string | null
  resourceId: string | null
  /** Usually success / failure / denied; unknown values still display. */
  outcome: string
  detail: string | null
}

/** Server-side query for GET /audit. Empty strings mean "all". */
export interface AuditQuery {
  page: number
  pageSize: number
  q: string
  category: string
  outcome: string
  /** Snapshot from page 1; send with later pages so rows don't shift while paging. */
  asOf?: string
}

/**
 * Dropdown options from GET /audit/filters, in display order. The first of each
 * is "All" with value `''` (send no parameter).
 */
export interface AuditFilterOptions {
  /** Values are sent as `category`. */
  activityTypes: readonly DropdownOption[]
  /** Values are sent as `outcome`. */
  outcomes: readonly DropdownOption[]
}

/** One page of activity plus the totals for the pagination bar. */
export interface AuditPage {
  items: AuditEvent[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  asOf: string
}
