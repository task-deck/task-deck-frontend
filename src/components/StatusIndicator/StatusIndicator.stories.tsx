import type { Meta, StoryObj } from '@storybook/react-vite'
import StatusIndicator from './StatusIndicator'

const meta = {
  title: 'components/StatusIndicator',
  component: StatusIndicator,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text' },
    tone: { control: 'inline-radio', options: ['success', 'warning', 'danger', 'info', 'neutral'] },
  },
  args: {
    label: 'Active',
    tone: 'success',
  },
} satisfies Meta<typeof StatusIndicator>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {}

export const Warning: Story = { args: { label: 'Invited', tone: 'warning' } }

export const Neutral: Story = { args: { label: 'Deactivated', tone: 'neutral' } }

export const Danger: Story = { args: { label: 'Failed', tone: 'danger' } }
