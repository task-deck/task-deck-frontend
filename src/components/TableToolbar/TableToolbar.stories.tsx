import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import Button from '@/components/Button'
import Dropdown from '@/components/Dropdown'
import TableToolbar from './TableToolbar'

const statusOptions = [
  { value: '', label: 'All statuses' },
  { value: 'running', label: 'Running' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
]

const startOptions = [
  { value: '', label: 'All starts' },
  { value: 'manual', label: 'Manual' },
  { value: 'scheduled', label: 'Scheduled' },
]

const meta = {
  title: 'components/TableToolbar',
  component: TableToolbar,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    searchValue: { control: 'text', description: 'Current search text (controlled)' },
    searchPlaceholder: { control: 'text' },
    searchLabel: { control: 'text', description: 'Accessible name of the search input' },
    actions: { control: false, description: 'Controls rendered on the right side' },
  },
  args: {
    searchValue: '',
    searchPlaceholder: 'Search by run id or automation…',
    onSearchChange: fn(),
  },
} satisfies Meta<typeof TableToolbar>

export default meta
type Story = StoryObj<typeof meta>

export const SearchOnly: Story = {}

export const WithTwoDropdowns: Story = {
  args: {
    actions: (
      <>
        <Dropdown aria-label="Status" options={statusOptions} />
        <Dropdown aria-label="Started by" options={startOptions} />
      </>
    ),
  },
}

export const WithThreeDropdowns: Story = {
  args: {
    actions: (
      <>
        <Dropdown aria-label="Status" options={statusOptions} />
        <Dropdown aria-label="Started by" options={startOptions} />
        <Dropdown
          aria-label="Automation"
          options={[
            { value: '', label: 'All automations' },
            { value: 'hr', label: 'HR Timesheet Export' },
            { value: 'ap', label: 'AP Invoice Intake' },
          ]}
        />
      </>
    ),
  },
}

/** `stretch`: search and dropdowns fill the row; the button keeps its size. */
export const Stretch: Story = {
  args: {
    stretch: true,
    actions: (
      <>
        <Dropdown aria-label="Status" options={statusOptions} />
        <Dropdown aria-label="Started by" options={startOptions} />
        <Button>Invite user</Button>
      </>
    ),
  },
}
