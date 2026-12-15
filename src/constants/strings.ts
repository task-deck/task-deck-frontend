/**
 * User-facing text for the application: brand, workspace and page copy.
 * Import from here instead of hard-coding strings in components.
 *
 */

export const brand = {
  name: 'TaskDeck',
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

export const toastStrings = {
  region: 'Notifications',
  dismiss: 'Dismiss notification',
} as const

export const modalStrings = {
  close: 'Close dialog',
} as const

export type UserStatus = 'active' | 'invited' | 'deactivated'

export const usersStrings = {
  lead: `Invite and manage Employees, Managers, and Workflow Administrators for your organization. The first Workflow Administrator is provisioned by ${brand.name} during onboarding. The last active Workflow Administrator cannot be deactivated.`,
  tableCaption: 'Users',
  searchLabel: 'Search users',
  searchPlaceholder: 'Search by name or email…',
  roleFilter: 'Role',
  statusFilter: 'Status',
  allRoles: 'All roles',
  allStatuses: 'All statuses',
  inviteUser: 'Invite user',
  columns: {
    name: 'Name',
    email: 'Email',
    role: 'Role',
    status: 'Status',
    lastLogin: 'Last login',
    actions: 'Actions',
  },
  statusLabels: {
    active: 'Active',
    invited: 'Invited',
    deactivated: 'Deactivated',
  } satisfies Record<UserStatus, string>,
  actions: {
    resend: 'Resend invite',
    deactivate: 'Deactivate',
    activate: 'Activate',
    resetAccess: 'Reset access',
  },
  loading: 'Loading users…',
  loadError: {
    title: "Couldn't load users",
    description: 'Check your connection and try again.',
    retry: 'Try again',
  },
  empty: {
    title: 'No users match',
    description: 'Try clearing filters, or invite someone to this workspace.',
    clearFilters: 'Clear filters',
  },
  invite: {
    title: 'Invite user',
    nameLabel: 'Name',
    namePlaceholder: 'Enter name',
    emailLabel: 'Email',
    emailPlaceholder: 'Enter email',
    roleLabel: 'Role',
    rolesLoading: 'Loading roles…',
    rolesError: "Couldn't load roles.",
    rolesRetry: 'Try again',
    roleHint:
      'Multiple Workflow Administrators are supported. You cannot deactivate the last active one.',
    cancel: 'Cancel',
    submit: 'Send invitation',
    errors: {
      nameRequired: 'Enter a name.',
      emailRequired: 'Enter an email address.',
      emailInvalid: 'Enter a valid email address, like name@company.com.',
      generic: 'Could not send the invitation. Try again.',
    },
  },
  toasts: {
    invited: 'Invitation sent',
    invitedMessage: (email: string) => `${email} was invited.`,
    resent: 'Invitation resent',
    resentMessage: (email: string) => `Sent again to ${email}.`,
    activated: 'User activated',
    activatedMessage: (email: string) => `${email} can sign in again.`,
    deactivated: 'User deactivated',
    deactivatedMessage: (email: string) => `${email} can no longer sign in.`,
    reset: 'Access reset',
    resetMessage: (email: string) => `A new invitation was prepared for ${email}.`,
    failed: 'Could not update',
    failedMessage: 'Try again.',
  },
} as const
