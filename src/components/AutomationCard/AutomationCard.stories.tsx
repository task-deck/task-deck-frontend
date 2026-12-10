import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import AutomationCard, { type Automation } from './AutomationCard'

const oracleReport = {
  id: 'oracle-ebs-report',
  name: 'Oracle EBS Report Automation',
  description:
    'Prepare a financial or operational report for a date range so your team can review balances without logging into Oracle EBS manually.',
  inputs: ['Report name', 'Date from', 'Date to'],
  category: 'Reporting',
  version: '1.2.0',
  status: 'available',
} satisfies Automation

const productSales = {
  id: 'product-sales-entry',
  name: 'Product Sales Entry',
  description:
    'Validate a list of sales lines (product, quantity, price) before they are submitted for processing.',
  inputs: [
    'Sales rows (product code, quantity, unit price)',
    'Confirmation that you reviewed the preview',
  ],
  category: 'Data entry',
  version: '1.0.4',
  status: 'available',
} satisfies Automation

const invoiceIntake = {
  id: 'ap-invoice-intake',
  name: 'AP Invoice Intake',
  description:
    'Capture supplier invoice headers and line totals, then queue them for accounts payable processing.',
  inputs: ['Supplier code', 'Invoice number', 'Line totals'],
  category: 'Finance',
  version: '0.9.1',
  status: 'unavailable',
  statusNote:
    'Temporarily unavailable while FlowPilot completes planned maintenance for invoice intake.',
} satisfies Automation

const meta = {
  title: 'components/AutomationCard',
  component: AutomationCard,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    status: { control: 'inline-radio', options: ['available', 'unavailable'] },
    statusNote: { control: 'text', description: 'Why the automation is unavailable' },
    inputs: { control: 'object', description: 'What the user has to provide; two are listed' },
  },
  args: {
    ...oracleReport,
    onRun: fn(),
    onViewDetails: fn(),
  },
} satisfies Meta<typeof AutomationCard>

export default meta
type Story = StoryObj<typeof meta>

export const Available: Story = {}

export const Unavailable: Story = {
  args: invoiceIntake,
}

/** Rendered in a loop as siblings, the cards share their borders. */
export const List: Story = {
  render: ({ onRun, onViewDetails }) => (
    <>
      {[oracleReport, productSales, invoiceIntake].map((automation) => (
        <AutomationCard
          key={automation.id}
          {...automation}
          onRun={onRun}
          onViewDetails={onViewDetails}
        />
      ))}
    </>
  ),
}

export const ListOnTablet: Story = {
  ...List,
  globals: { viewport: { value: 'tablet' } },
}

export const ListOnMobile: Story = {
  ...List,
  globals: { viewport: { value: 'mobile' } },
}
