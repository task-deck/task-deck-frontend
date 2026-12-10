import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import InputField from './InputField'

const meta = {
  title: 'components/InputField',
  component: InputField,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text', description: 'Visible label above the input' },
    helperText: { control: 'text', description: 'Helper text below the input' },
    error: { control: 'text', description: 'Error message; also marks the input invalid' },
    required: { control: 'boolean', description: 'Shows the * marker and sets required' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Display name',
    onChange: fn(),
  },
} satisfies Meta<typeof InputField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { required: true, defaultValue: 'Jordan Lee' },
}

export const WithHelperText: Story = {
  args: { helperText: 'This is how other people will see you.', placeholder: 'Your name' },
}

export const WithError: Story = {
  args: { required: true, error: 'Display name is required.' },
}

export const Password: Story = {
  args: { label: 'Password', type: 'password', required: true, defaultValue: 'hunter2' },
}

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Jordan Lee' },
}
