import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import Button from '@/components/Button'
import InputField from '@/components/InputField'
import Modal from './Modal'

const meta = {
  title: 'components/Modal',
  component: Modal,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    title: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    closeOnBackdrop: { control: 'boolean', description: 'Close when the backdrop is clicked' },
    children: { control: false },
    footer: { control: false },
  },
  args: {
    open: false,
    onClose: fn(),
    title: 'Invite user',
    size: 'md',
    children: null,
  },
} satisfies Meta<typeof Modal>

export default meta
type Story = StoryObj<typeof meta>

/** Opens from a button; Escape, the close button or the backdrop close it. */
export const Default: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false)
    const close = () => setOpen(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal
          {...args}
          open={open}
          onClose={close}
          footer={
            <>
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
              <Button onClick={close}>Send invitation</Button>
            </>
          }
        >
          <InputField label="Email" required placeholder="name@company.com" data-autofocus />
        </Modal>
      </>
    )
  },
}
