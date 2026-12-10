import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { fn } from 'storybook/test'
import Pagination from './Pagination'

const meta = {
  title: 'components/Pagination',
  component: Pagination,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    page: { control: { type: 'number', min: 1 }, description: 'Current page (1-based)' },
    pageSize: { control: { type: 'number', min: 1 } },
    totalItems: { control: { type: 'number', min: 0 } },
  },
  args: {
    page: 1,
    pageSize: 10,
    totalItems: 16,
    onPageChange: fn(),
  },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithPageSize: Story = {
  args: { onPageSizeChange: fn() },
}

export const LastPage: Story = {
  args: { page: 2, onPageSizeChange: fn() },
}

export const Empty: Story = {
  args: { totalItems: 0 },
}

export const Interactive: Story = {
  render: function Render(args) {
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    return (
      <Pagination
        {...args}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    )
  },
  args: { totalItems: 137 },
}
