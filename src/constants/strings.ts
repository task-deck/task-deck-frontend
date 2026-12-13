/**
 * User-facing text for the application: brand, workspace and page copy.
 * Import from here instead of hard-coding strings in components.
 *
 */

export const brand = {
  name: 'FlowPilot',
  tagline: 'Control Center',
} as const

export const workspace = {
  name: 'Acme Manufacturing',
} as const

export type RunPreviewStatus = 'completed' | 'running' | 'failed'

export interface RunPreviewItem {
  id: string
  name: string
  status: RunPreviewStatus
}

/** Hero panel on the signed-out pages (PublicLayout). */
export const publicLayoutStrings = {
  heroTitleLines: ['Run the work.', 'Track the outcome.'],
  heroBody: 'Approved automations, clear status, and results your team can trust.',
  previewTitle: `${workspace.name} / Run history`,
  statusLabels: {
    completed: 'Completed',
    running: 'Running',
    failed: 'Failed',
  } satisfies Record<RunPreviewStatus, string>,
  /** Sample run history. Decorative only. */
  runPreview: [
    { id: 'JOB-000018', name: 'Oracle EBS Report', status: 'completed' },
    { id: 'JOB-000021', name: 'Inventory Reorder', status: 'running' },
    { id: 'JOB-000014', name: 'Product Sales Entry', status: 'failed' },
    { id: 'JOB-000020', name: 'HR Timesheet Export', status: 'completed' },
  ] satisfies RunPreviewItem[],
} as const

export const loginStrings = {
  title: 'Sign in',
  lead: 'Enter your workspace credentials to continue.',
  usernameLabel: 'Username or email',
  usernamePlaceholder: 'Enter your username or email',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Enter password',
  submit: 'Sign in',
  errors: {
    invalidCredentials: 'Incorrect username or password.',
    tooManyAttempts: 'Too many sign-in attempts. Wait a moment and try again.',
    network: "Can't reach the server. Check your connection and try again.",
    generic: 'Something went wrong while signing in. Try again.',
  },
} as const

export type AutomationStatus = 'available' | 'unavailable'

export const automationCardStrings = {
  run: 'Run',
  viewDetails: 'View details',
  youProvide: 'You provide:',
  statusLabels: {
    available: 'Available',
    unavailable: 'Temporarily unavailable',
  } satisfies Record<AutomationStatus, string>,
} as const

export const leftNavStrings = {
  label: 'Main',
  close: 'Close navigation',
  workspace: 'Workspace',
} as const

export const placeholderStrings = {
  title: 'Coming soon',
  description: 'This section is not available yet.',
} as const

export const breadcrumbsStrings = {
  label: 'Breadcrumb',
} as const

export const appHeaderStrings = {
  notifications: 'Notifications',
  unreadNotifications: 'Notifications, unread',
  switchToDark: 'Switch to dark theme',
  switchToLight: 'Switch to light theme',
  accountMenu: 'Account menu',
  signOut: 'Sign out',
} as const

export const inputFieldStrings = {
  showPassword: 'Show password',
  hidePassword: 'Hide password',
} as const
