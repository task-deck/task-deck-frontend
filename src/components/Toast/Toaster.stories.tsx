import type { Meta, StoryObj } from '@storybook/react-vite'
import Button from '@/components/Button'
import { toast } from '@/store/toast'
import Toaster from './Toaster'

const meta = {
  title: 'components/Toast',
  component: Toaster,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

/** Raise toasts with the `toast` helper from '@/store/toast'; <Toaster /> renders them. */
export const Tones: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      <Button onClick={() => toast.success('Invitation sent', 'ra@gmail.com was invited.')}>
        Success
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast.danger('Could not update', 'The last active admin cannot be removed.')}
      >
        Danger
      </Button>
      <Button variant="secondary" onClick={() => toast.warning('Schedule paused')}>
        Warning
      </Button>
      <Button variant="secondary" onClick={() => toast.info('Run queued', 'JOB-000035-HR02')}>
        Info
      </Button>
      <Toaster />
    </div>
  ),
}
