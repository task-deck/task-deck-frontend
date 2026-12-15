import type { Meta, StoryObj } from '@storybook/react-vite'
import { Activity, CalendarDays, Clock, Cog, FileText, LayoutGrid } from 'lucide-react'
import { fn } from 'storybook/test'
import StoryRouter from '@/utils/StoryRouter'
import LeftNav from './LeftNav'

const items = [
  { to: '/', label: 'Overview', icon: LayoutGrid },
  { to: '/automations', label: 'Automations', icon: Cog },
  { to: '/users', label: 'Run History', icon: Clock },
  { to: '/schedules', label: 'Schedules', icon: CalendarDays },
  { to: '/health', label: 'Health', icon: Activity },
] as const

const meta = {
  title: 'components/LeftNav',
  component: LeftNav,
  decorators: [(Story) => <StoryRouter story={Story} />],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  argTypes: {
    open: { control: 'boolean', description: 'Shows the drawer below breakpoints.lg' },
    userRole: { control: 'text' },
  },
  args: {
    items,
    workspaceName: 'Acme Manufacturing',
    userName: 'Morgan Chen',
    userRole: 'Business Manager',
    onClose: fn(),
  },
} satisfies Meta<typeof LeftNav>

export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = {
  globals: { viewport: { value: 'desktop' } },
}

export const Wide: Story = {
  globals: { viewport: { value: 'wide' } },
}

export const LongNames: Story = {
  args: {
    items: [
      ...items,
      { to: '/reports', label: 'Quarterly reports and reconciliation results', icon: FileText },
    ],
    workspaceName: 'Acme Manufacturing and Distribution International',
    userName: 'morgan.chen@acme-manufacturing.com',
    userRole: 'Regional Business Operations Manager',
  },
  globals: { viewport: { value: 'desktop' } },
}

export const MobileDrawer: Story = {
  args: { open: true },
  globals: { viewport: { value: 'mobile' } },
}
