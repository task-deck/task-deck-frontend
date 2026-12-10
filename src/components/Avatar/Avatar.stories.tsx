import type { Meta, StoryObj } from '@storybook/react-vite'
import Avatar from './Avatar'

const meta = {
  title: 'components/Avatar',
  component: Avatar,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    name: { control: 'text', description: 'Full name or email the initials come from' },
  },
  args: {
    name: 'Morgan Chen',
  },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SingleName: Story = {
  args: { name: 'Jordan' },
}

export const Email: Story = {
  args: { name: 'morgan.chen@acme.com' },
}
