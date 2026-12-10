import type { Meta, StoryObj } from '@storybook/react-vite'
import { FolderOpen, SearchX, Workflow } from 'lucide-react'
import EmptyState from './EmptyState'

const meta = {
  title: 'components/EmptyState',
  component: EmptyState,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    size: { control: 'inline-radio', options: ['default', 'compact'] },
    icon: { control: false, description: 'Lucide icon component (defaults to Inbox)' },
  },
  args: {
    title: 'No data yet',
    description: 'Items will show up here once they are created.',
  },
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoSearchResults: Story = {
  args: {
    icon: SearchX,
    title: 'No runs match your filters',
    description: 'Try a different search term or clear the filters.',
    size: 'compact',
  },
}

export const WithAction: Story = {
  args: {
    icon: Workflow,
    title: 'No automations yet',
    description: 'Create your first automation to start scheduling runs.',
    action: (
      <button type="button" style={{ padding: '0.55rem 0.85rem' }}>
        Create automation
      </button>
    ),
  },
}

export const TitleOnly: Story = {
  args: { icon: FolderOpen, title: 'This folder is empty', description: undefined },
}
