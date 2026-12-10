import type { Meta, StoryObj } from '@storybook/react-vite'
import { CircleCheck, CircleDashed, CirclePause, CircleX, Clock, Loader } from 'lucide-react'
import { fn } from 'storybook/test'
import Dropdown from './Dropdown'

const statusOptions = [
  { value: '', label: 'All statuses' },
  { value: 'queued', label: 'Queued' },
  { value: 'running', label: 'Running' },
  { value: 'succeeded', label: 'Succeeded' },
  { value: 'failed', label: 'Failed' },
  { value: 'interrupted', label: 'Interrupted' },
]

const statusOptionsWithIcons = [
  { value: '', label: 'All statuses', icon: CircleDashed },
  { value: 'queued', label: 'Queued', icon: Clock },
  { value: 'running', label: 'Running', icon: Loader },
  { value: 'succeeded', label: 'Succeeded', icon: CircleCheck },
  { value: 'failed', label: 'Failed', icon: CircleX },
  { value: 'interrupted', label: 'Interrupted', icon: CirclePause, disabled: true },
]

const meta = {
  title: 'components/Dropdown',
  component: Dropdown,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text', description: 'Visible label above the dropdown' },
    placeholder: { control: 'text', description: 'Text shown while nothing is selected' },
    helperText: { control: 'text', description: 'Helper text below the dropdown' },
    error: { control: 'text', description: 'Error message; also marks the dropdown invalid' },
    required: { control: 'boolean', description: 'Shows the * marker and sets aria-required' },
    disabled: { control: 'boolean' },
  },
  args: {
    options: statusOptions,
    onChange: fn(),
  },
} satisfies Meta<typeof Dropdown>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: { 'aria-label': 'Status' },
}

export const WithIcons: Story = {
  args: { label: 'Status', options: statusOptionsWithIcons },
}

export const WithLabel: Story = {
  args: { label: 'Status', required: true, helperText: 'Only runs with this status are shown.' },
}

export const WithPlaceholder: Story = {
  args: { label: 'Status', placeholder: 'Choose a status', options: statusOptions.slice(1) },
}

export const WithError: Story = {
  args: { label: 'Status', required: true, error: 'Pick a status.' },
}

export const Disabled: Story = {
  args: { label: 'Status', disabled: true },
}
