import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import StoryRouter from '@/utils/StoryRouter'
import AppHeader from './AppHeader'

const meta = {
  title: 'components/AppHeader',
  component: AppHeader,
  decorators: [(Story) => <StoryRouter story={Story} />],
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  argTypes: {
    title: { control: 'text', description: 'Module or page name' },
    userName: { control: 'text' },
    userRole: { control: 'text', description: 'Shown on the account button in place of the name' },
    themeMode: { control: 'inline-radio', options: ['light', 'dark'] },
    hasUnreadNotifications: { control: 'boolean' },
  },
  args: {
    title: 'Automations',
    userName: 'Mara Chen',
    userRole: 'Business Manager',
    themeMode: 'light',
    onThemeToggle: fn(),
    onNotificationsClick: fn(),
    onSignOut: fn(),
  },
} satisfies Meta<typeof AppHeader>

export default meta
type Story = StoryObj<typeof meta>

const insideModule = {
  title: 'Oracle EBS Report Automation',
  breadcrumbs: [{ label: 'Automations', to: '/dashboard' }, { label: 'Details' }],
} satisfies Partial<Story['args']>

export const Default: Story = {}

export const UnreadNotifications: Story = {
  args: { hasUnreadNotifications: true },
}

export const InsideModule: Story = {
  args: insideModule,
}

export const NameWithoutRole: Story = {
  args: { userRole: undefined, userName: 'mara.chen@acme-manufacturing.com' },
}

export const LongTitle: Story = {
  args: {
    title: 'Quarterly inventory reconciliation across every regional warehouse',
    breadcrumbs: [
      { label: 'Automations', to: '/dashboard' },
      { label: 'Quarterly inventory reconciliation across every regional warehouse' },
    ],
  },
}

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet' } },
}

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
}

export const MobileInsideModule: Story = {
  args: insideModule,
  globals: { viewport: { value: 'mobile' } },
}
