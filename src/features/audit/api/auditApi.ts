/**
 * Activity log endpoint (Workflow Admin only).
 *
 * GET /audit is live: newest first, server-side search (q), category and
 * outcome filters, and page / page_size pagination. Every response carries
 * `as_of`; sending it back with later pages freezes the list at that moment,
 * so entries recorded meanwhile don't push rows from page to page.
 *
 * GET /audit/filters gives the options for the two dropdowns; their values are
 * what GET /audit takes as `category` and `outcome`.
 */

import { apiRequest } from '@/api/client'
import type { DropdownOption } from '@/components/Dropdown'
import { allCategoriesOption, allOutcomesOption } from '../auditOptions'
import type { AuditEvent, AuditFilterOptions, AuditPage, AuditQuery } from '../types'

interface AuditEventResponse {
  id: string
  created_at: string
  actor_id: string | null
  actor_email: string | null
  action: string
  action_label: string | null
  resource_type: string | null
  resource_id: string | null
  outcome: string
  detail: string | null
  ip_address: string | null
}

interface AuditPageResponse {
  items: AuditEventResponse[]
  total: number
  page: number
  page_size: number
  total_pages: number
  as_of: string
}

/** API limits. */
export const MAX_PAGE_SIZE = 100
export const MAX_QUERY_LENGTH = 100

const toAuditEvent = (event: AuditEventResponse): AuditEvent => ({
  id: event.id,
  createdAt: event.created_at,
  actorEmail: event.actor_email,
  action: event.action,
  actionLabel: event.action_label || event.action,
  resourceType: event.resource_type,
  resourceId: event.resource_id,
  outcome: event.outcome,
  detail: event.detail,
})

interface FilterOptionResponse {
  /** Missing or null on the "All …" entry: leave the parameter out of GET /audit. */
  value?: string | null
  label: string
}

interface AuditFiltersResponse {
  activity_types?: FilterOptionResponse[]
  outcomes?: FilterOptionResponse[]
}

/**
 * Maps one list to Dropdown options, in the API's order. The "All" entry
 * (value null) becomes `''`, which listAuditEvents leaves out of the query.
 * Malformed entries and repeated values are skipped instead of failing the
 * dropdown; if the API sends no "All" entry, `allOption` is put first.
 */
const toFilterOptions = (items: unknown, allOption: DropdownOption): readonly DropdownOption[] => {
  const seen = new Set<string>()
  const options: DropdownOption[] = []
  for (const item of Array.isArray(items) ? (items as FilterOptionResponse[]) : []) {
    if (typeof item?.label !== 'string' || !item.label) continue
    const value = item.value ?? ''
    if (typeof value !== 'string' || seen.has(value)) continue
    seen.add(value)
    options.push({ value, label: item.label })
  }
  // "All" always first, so the default selection reads correctly.
  const allIndex = options.findIndex((option) => option.value === '')
  const all = allIndex === -1 ? allOption : options.splice(allIndex, 1)[0]
  return [all, ...options]
}

/** Options for the Activity type and Outcome dropdowns (Workflow Admin only; 403 otherwise). */
export const getAuditFilters = async (signal?: AbortSignal): Promise<AuditFilterOptions> => {
  const data = await apiRequest<AuditFiltersResponse | null>('/audit/filters', { signal })
  return {
    activityTypes: toFilterOptions(data?.activity_types, allCategoriesOption),
    outcomes: toFilterOptions(data?.outcomes, allOutcomesOption),
  }
}

/** One page of activity. Pass `signal` to cancel it when the query changes. */
export const listAuditEvents = async (
  { page, pageSize, q, category, outcome, asOf }: AuditQuery,
  signal?: AbortSignal,
): Promise<AuditPage> => {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(Math.min(pageSize, MAX_PAGE_SIZE)),
  })
  const search = q.trim().slice(0, MAX_QUERY_LENGTH)
  if (search) params.set('q', search)
  if (category) params.set('category', category)
  if (outcome) params.set('outcome', outcome)
  if (asOf) params.set('as_of', asOf)

  const data = await apiRequest<AuditPageResponse>(`/audit?${params}`, { signal })
  return {
    items: data.items.map(toAuditEvent),
    total: data.total,
    page: data.page,
    pageSize: data.page_size,
    totalPages: data.total_pages,
    asOf: data.as_of,
  }
}
