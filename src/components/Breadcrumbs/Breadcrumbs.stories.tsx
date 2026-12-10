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
    items: [{ label: 'Automations', to: '/dashboard' }, { label: 'Details' }],
  },
} satisfies Meta<typeof Breadcrumbs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ThreeLevels: Story = {
  args: {
    items: [
      { label: 'Automations', to: '/dashboard' },
      { label: 'Oracle EBS Report Automation', to: '/dashboard' },
      { label: 'Run history' },
    ],
  },
}

export const LongCurrentPage: Story = {
  args: {
    items: [
      { label: 'Automations', to: '/dashboard' },
      { label: 'Quarterly inventory reconciliation across every regional warehouse' },
    ],
  },
  globals: { viewport: { value: 'mobile' } },
}
