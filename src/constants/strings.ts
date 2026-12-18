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

/** Colour of a status pill in the hero preview. */
export type PreviewTone = 'success' | 'info' | 'danger'

export interface PreviewRow {
  id: string
  name: string
  status: string
  tone: PreviewTone
  /** Tinted background, to draw the eye to one row. */
  highlight?: boolean
}

/**
 * Hero panel content on a signed-out page (PublicLayout). A route picks its own
 * with `staticData.publicHero`; the rest show the sign-in hero.
 */
export interface PublicHero {
  titleLines: readonly string[]
  body: string
  previewTitle: string
  /** Sample rows. Decorative only. */
  previewRows: readonly PreviewRow[]
}

/** Sign-in hero: sample run history. */
export const signInHero: PublicHero = {
  titleLines: ['Run the work.', 'Track the outcome.'],
  body: 'Approved automations, clear status, and results your team can trust.',
  previewTitle: `${workspace.name} / Run history`,
  previewRows: [
    { id: 'JOB-000018', name: 'Oracle EBS Report', status: 'Completed', tone: 'success' },
    {
      id: 'JOB-000021',
      name: 'Inventory Reorder',
      status: 'Running',
      tone: 'info',
      highlight: true,
    },
    { id: 'JOB-000014', name: 'Product Sales Entry', status: 'Failed', tone: 'danger' },
    { id: 'JOB-000020', name: 'HR Timesheet Export', status: 'Completed', tone: 'success' },
  ],
}

/** Accept-invitation hero: sample users list. */
export const invitationHero: PublicHero = {
  titleLines: ["You're invited.", 'Activate your access.'],
  body: 'Set a password to join your workspace and start running approved automations.',
  previewTitle: `${workspace.name} / Users`,
  previewRows: [
    { id: 'USR-0004', name: 'Sam Okonkwo', status: 'Invited', tone: 'info' },
    { id: 'USR-0005', name: 'Priya Nair', status: 'Invited', tone: 'info', highlight: true },
    { id: 'USR-0002', name: 'Jordan Lee', status: 'Active', tone: 'success' },
    { id: 'USR-0003', name: 'Morgan Chen', status: 'Active', tone: 'success' },
  ],
}

/** Minimum password length, as the API enforces it. */
export const PASSWORD_MIN_LENGTH = 8

/** Checklist under a new-password field (features/auth/passwordRules.ts). */
export const passwordRuleStrings = {
  listLabel: 'Password requirements',
  length: `At least ${PASSWORD_MIN_LENGTH} characters`,
  upper: 'One uppercase letter',
  lower: 'One lowercase letter',
  number: 'One number',
  symbol: 'One special character',
  /** Read after each rule by screen readers. */
  met: ' (met)',
  notMet: ' (not met)',
} as const

export const acceptInvitationStrings = {
  title: 'Accept invitation',
  lead: 'Choose a password to activate your account. You can sign in afterward.',
  passwordLabel: 'Password',
  passwordPlaceholder: `At least ${PASSWORD_MIN_LENGTH} characters`,
  confirmLabel: 'Confirm password',
  submit: 'Activate account',
  alreadyActivated: 'Already activated?',
  signIn: 'Sign in',
  /** Toast raised on the way to /login after the account is activated. */
  activated: {
    title: 'Password updated',
    message: 'Your account is active. Sign in with your new password.',
  },
  invalidLink: {
    title: 'Invitation link not valid',
    lead: 'This link has expired, was already used, or is no longer active. Ask your Workflow Administrator to send a new invitation.',
  },
  errors: {
    weakPassword: 'Meet every password requirement below.',
    mismatch: "Passwords don't match.",
    network: "Can't reach the server. Check your connection and try again.",
    generic: 'Something went wrong while activating your account. Try again.',
  },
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
    reinvited: 'User reactivated',
    reinvitedMessage: (email: string) => `A new invitation was sent to ${email}.`,
    deactivated: 'User deactivated',
    deactivatedMessage: (email: string) => `${email} can no longer sign in.`,
    reset: 'Access reset',
    resetMessage: (email: string) => `A new invitation was prepared for ${email}.`,
    failed: 'Could not update',
    failedMessage: 'Try again.',
  },
} as const

export const auditStrings = {
  lead: 'Organizational activity in business language — sign-ins, executions, catalog changes, schedules, and user management. Infrastructure events are hidden.',
  tableCaption: 'Activity',
  searchLabel: 'Search activity',
  searchPlaceholder: 'Search actor, activity, or resource…',
  categoryFilter: 'Activity type',
  outcomeFilter: 'Outcome',
  allCategories: 'All activity',
  allOutcomes: 'All outcomes',
  hint: 'Activity rows are workspace records for operational review — not a tamper-proof forensic ledger.',
  columns: {
    when: 'When',
    actor: 'Actor',
    activity: 'Activity',
    resource: 'Resource',
    outcome: 'Outcome',
    detail: 'Detail',
  },
  loading: 'Loading activity…',
  loadError: {
    title: "Couldn't load activity",
    description: 'Check your connection and try again.',
    retry: 'Try again',
  },
  empty: {
    title: 'No activity matches',
    description: 'Try clearing filters or choose a broader activity type.',
    clearFilters: 'Clear filters',
  },
} as const
