import type { Meta, StoryObj } from '@storybook/react-vite'
import { useDeferredValue, useMemo, useState } from 'react'
import { SearchX } from 'lucide-react'
import Dropdown from '@/components/Dropdown'
import EmptyState from '@/components/EmptyState'
import TableToolbar from '@/components/TableToolbar'
import Pagination from '@/components/Pagination'
import { Mono } from '@/components/Typography'
import { getPageCount } from '@/utils/getPageCount'
import DataTable from './DataTable'
import { createDataTableColumnHelper } from './dataTableColumns'

type RunStatus = 'running' | 'waiting' | 'queued' | 'completed' | 'failed' | 'attention'

interface Run {
  id: string
  automation: string
  started: string
  status: RunStatus
  startedBy: 'Manual' | 'Scheduled'
}

const statusMeta: Record<RunStatus, { label: string; color: string }> = {
  running: { label: 'Running', color: 'var(--info)' },
  waiting: { label: 'Waiting to start', color: 'var(--accent)' },
  queued: { label: 'Queued', color: 'var(--queued)' },
  completed: { label: 'Completed', color: 'var(--success)' },
  failed: { label: 'Failed', color: 'var(--danger)' },
  attention: { label: 'Needs attention', color: 'var(--warning)' },
}

const runs: Run[] = [
  ['JOB-000035-HR02', 'HR Timesheet Export', '31 Oct 2026, 10:15', 'running', 'Manual'],
  ['JOB-000023-DSP01', 'Inventory Reorder Check', '31 Oct 2026, 09:08', 'waiting', 'Scheduled'],
  ['JOB-000021-QUE01', 'Product Sales Entry', '31 Oct 2026, 09:05', 'queued', 'Manual'],
  ['JOB-000022-RUN01', 'Oracle EBS Report Automation', '31 Oct 2026, 09:00', 'running', 'Manual'],
  ['JOB-000032-INV01', 'Inventory Reorder Check', '31 Oct 2026, 06:00', 'completed', 'Scheduled'],
  ['JOB-000031-AP02', 'AP Invoice Intake', '30 Oct 2026, 15:05', 'failed', 'Manual'],
  ['JOB-000030-AP01', 'AP Invoice Intake', '30 Oct 2026, 11:20', 'completed', 'Manual'],
  [
    'JOB-000036-OR02',
    'Oracle EBS Report Automation',
    '30 Oct 2026, 08:00',
    'completed',
    'Scheduled',
  ],
  ['JOB-000020-ATT01', 'Product Sales Entry', '29 Oct 2026, 14:20', 'attention', 'Manual'],
  ['JOB-000033-INV02', 'Inventory Reorder Check', '29 Oct 2026, 13:40', 'completed', 'Manual'],
  ['JOB-000019-HR01', 'HR Timesheet Export', '29 Oct 2026, 09:00', 'completed', 'Scheduled'],
  ['JOB-000018-AP03', 'AP Invoice Intake', '28 Oct 2026, 16:45', 'failed', 'Manual'],
  ['JOB-000017-PSE02', 'Product Sales Entry', '28 Oct 2026, 10:30', 'completed', 'Manual'],
  [
    'JOB-000016-OR01',
    'Oracle EBS Report Automation',
    '28 Oct 2026, 08:00',
    'completed',
    'Scheduled',
  ],
  ['JOB-000015-INV03', 'Inventory Reorder Check', '27 Oct 2026, 06:00', 'completed', 'Scheduled'],
  ['JOB-000014-HR03', 'HR Timesheet Export', '26 Oct 2026, 17:10', 'attention', 'Manual'],
].map(([id, automation, started, status, startedBy]) => ({
  id,
  automation,
  started,
  status: status as RunStatus,
  startedBy: startedBy as Run['startedBy'],
}))

const column = createDataTableColumnHelper<Run>()

const columns = column.columns([
  column.accessor('id', {
    header: 'Run ID',
    meta: { width: '17%' },
    cell: (info) => <Mono>{info.getValue()}</Mono>,
  }),
  column.accessor('automation', { header: 'Automation', meta: { width: '27%' } }),
  column.accessor('started', { header: 'Started', meta: { width: '18%' } }),
  column.accessor('status', {
    header: 'Status',
    meta: { width: '17%' },
    cell: (info) => {
      const { label, color } = statusMeta[info.getValue()]
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
          <span style={{ width: 9, height: 9, background: color }} />
          <strong style={{ color }}>{label}</strong>
        </span>
      )
    },
  }),
  column.accessor('startedBy', { header: 'Started by', meta: { width: '12%' } }),
  column.display({
    id: 'actions',
    header: () => <span hidden>Actions</span>,
    cell: ({ row }) => (
      <a href={`#${row.original.id}`} style={{ color: 'var(--link)' }}>
        Details
      </a>
    ),
  }),
])

const statusOptions = [
  { value: '', label: 'All statuses' },
  ...Object.entries(statusMeta).map(([value, { label }]) => ({ value, label })),
]

const startOptions = [
  { value: '', label: 'All starts' },
  { value: 'Manual', label: 'Manual' },
  { value: 'Scheduled', label: 'Scheduled' },
]

const getRunId = (run: Run) => run.id

const noMatchingRuns = (
  <EmptyState
    size="compact"
    icon={SearchX}
    title="No runs match your filters"
    description="Try a different search term or clear the filters."
  />
)

const meta = {
  title: 'components/DataTable',
  component: DataTable,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    caption: { control: 'text', description: 'Accessible name of the table (visually hidden)' },
    emptyState: { control: false, description: 'Shown when there are no rows' },
  },
  args: {
    caption: 'Automation runs',
    columns,
    rows: runs.slice(0, 10),
    getRowId: getRunId,
  },
} satisfies Meta<typeof DataTable<Run>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Empty: Story = {
  args: { rows: [] },
}

export const CustomEmptyState: Story = {
  args: { rows: [], emptyState: noMatchingRuns },
}

/** TableToolbar + DataTable + Pagination wired together with client-side filtering. */
export const WithFiltersAndPagination: Story = {
  render: function Render(args) {
    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [startedBy, setStartedBy] = useState('')
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const deferredSearch = useDeferredValue(search)

    const filteredRuns = useMemo(() => {
      const query = deferredSearch.trim().toLowerCase()
      return runs.filter(
        (run) =>
          (!status || run.status === status) &&
          (!startedBy || run.startedBy === startedBy) &&
          (!query ||
            run.id.toLowerCase().includes(query) ||
            run.automation.toLowerCase().includes(query)),
      )
    }, [deferredSearch, status, startedBy])

    // Stay on a valid page when filtering shrinks the list.
    const currentPage = Math.min(page, getPageCount(filteredRuns.length, pageSize))
    const pageRuns = useMemo(
      () => filteredRuns.slice((currentPage - 1) * pageSize, currentPage * pageSize),
      [filteredRuns, currentPage, pageSize],
    )

    return (
      <DataTable
        caption={args.caption}
        columns={columns}
        rows={pageRuns}
        getRowId={getRunId}
        emptyState={noMatchingRuns}
        toolbar={
          <TableToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search by run id or automation…"
            actions={
              <>
                <Dropdown
                  aria-label="Status"
                  options={statusOptions}
                  value={status}
                  onChange={setStatus}
                />
                <Dropdown
                  aria-label="Started by"
                  options={startOptions}
                  value={startedBy}
                  onChange={setStartedBy}
                />
              </>
            }
          />
        }
        footer={
          <Pagination
            page={currentPage}
            pageSize={pageSize}
            totalItems={filteredRuns.length}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        }
      />
    )
  },
}
