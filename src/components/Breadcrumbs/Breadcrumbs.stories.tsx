import type { Meta, StoryObj } from '@storybook/react-vite'
import StoryRouter from '@/utils/StoryRouter'
import Breadcrumbs from './Breadcrumbs'

const meta = {
  title: 'components/Breadcrumbs',
  component: Breadcrumbs,
  decorators: [(Story) => <StoryRouter story={Story} />],
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  args: {
    items: [{ label: 'Automations', to: '/overview' }, { label: 'Details' }],
  },
} satisfies Meta<typeof Breadcrumbs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ThreeLevels: Story = {
  args: {
    items: [
      { label: 'Automations', to: '/overview' },
      { label: 'Oracle EBS Report Automation', to: '/overview' },
      { label: 'Run history' },
    ],
  },
}

export const LongCurrentPage: Story = {
  args: {
    items: [
      { label: 'Automations', to: '/overview' },
      { label: 'Quarterly inventory reconciliation across every regional warehouse' },
    ],
  },
  globals: { viewport: { value: 'mobile' } },
}
