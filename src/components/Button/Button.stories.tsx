import type { Meta, StoryObj } from '@storybook/react-vite'
import { ArrowRight, Save } from 'lucide-react'
import Button from './Button'

const meta = {
  title: 'components/Button',
  component: Button,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost'] },
    fullWidth: { control: 'boolean', description: 'Stretch to the container width' },
    loading: { control: 'boolean', description: 'Spinner in place of the start icon' },
    disabled: { control: 'boolean' },
    startIcon: { control: false, description: 'Lucide icon before the label' },
    endIcon: { control: false, description: 'Lucide icon after the label' },
    children: { control: 'text' },
  },
  args: {
    variant: 'primary',
    children: 'Save preferences',
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}

export const Secondary: Story = {
  args: { variant: 'secondary', children: 'Forgot password' },
}

export const Ghost: Story = {
  args: { variant: 'ghost', children: 'Resend invite' },
}

export const WithStartIcon: Story = {
  args: { startIcon: Save },
}

export const WithEndIcon: Story = {
  args: { variant: 'secondary', endIcon: ArrowRight, children: 'Forgot password' },
}

export const Loading: Story = {
  args: { startIcon: Save, loading: true },
}

export const Disabled: Story = {
  args: { disabled: true },
}

export const FullWidth: Story = {
  args: { fullWidth: true },
}

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.75rem', justifyContent: 'start' }}>
      {(['primary', 'secondary'] as const).map((variant) => (
        <div key={variant} style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant={variant}>Save preferences</Button>
          <Button variant={variant} startIcon={Save}>
            Save preferences
          </Button>
          <Button variant={variant} endIcon={ArrowRight}>
            Forgot password
          </Button>
          <Button variant={variant} startIcon={Save} loading>
            Saving
          </Button>
          <Button variant={variant} disabled>
            Disabled
          </Button>
        </div>
      ))}
    </div>
  ),
}
