import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import Toaster from '@/components/Toast'
import { useToastStore } from '@/store/toast'
import { useRoleOptionsStore } from '../hooks/useRoleOptions'
import UsersPage from './UsersPage'

/** A user as GET /users returns it. */
interface ApiUser {
  id: string
  username: string
  email: string
  display_name: string | null
  role: string
  role_label: string | undefined
  status: string
  invited_at: string | null
  last_login_at: string | null
}

const apiUser = (index: number, overrides: Partial<ApiUser> = {}): ApiUser => ({
  id: `user-${index}`,
  username: `user${index}`,
  email: `user${index}@acme.com`,
  display_name: `User ${index}`,
  role: 'employee',
  role_label: 'Business User',
  status: 'active',
  invited_at: null,
  last_login_at: null,
  ...overrides,
})

/** 25 users, newest first, as the backend stores them. */
const seedUsers = [
  apiUser(1, {
    display_name: 'Alex Rivera',
    email: 'alex.rivera@acme.com',
    role: 'workflow_admin',
    role_label: 'Workflow Admin',
    last_login_at: '2026-10-31T08:12:00',
  }),
  apiUser(2, { display_name: 'Sam Okonkwo', email: 'sam.okonkwo@acme.com', status: 'invited' }),
  apiUser(3, { display_name: null, username: 'morgan.chen', email: 'morgan.chen@acme.com' }),
  ...Array.from({ length: 22 }, (_, index) => apiUser(index + 4)),
]

/** The fake backend's users; reset before each test, changed by invitations. */
let directory: ApiUser[] = []

/** Fake POST /users/invitations: 409 for a known email, else stores the user newest first. */
const createInvitation = (init?: RequestInit): Response => {
  const body = JSON.parse(String(init?.body)) as {
    email: string
    role: string
    display_name?: string
  }
  if (directory.some((user) => user.email === body.email)) {
    return Response.json({ detail: 'Email already registered' }, { status: 409 })
  }
  const user = apiUser(directory.length + 1, {
    username: body.email.split('@')[0],
    email: body.email,
    display_name: body.display_name ?? null,
    role: body.role,
    role_label: apiRoles.find((role) => role.value === body.role)?.label,
    status: 'invited',
    invited_at: '2026-12-15T10:00:00+00:00',
  })
  directory = [user, ...directory]
  return Response.json(user, { status: 201 })
}

/** GET /users/roles, in display order. */
const apiRoles = [
  { value: 'employee', label: 'Business User' },
  { value: 'manager', label: 'Business Manager' },
  { value: 'workflow_admin', label: 'Workflow Admin' },
]

/**
 * Fakes GET /users/roles and GET /users (which applies role / status filters and pagination like the API.
 * Returns the mock so tests can check the query each request sent.
 */
/** Fake POST /users/{id}/resend-invitation: 404 unknown user, 400 not invited, else new invited_at. */
const resendInvitation = (userId: string): Response => {
  const user = directory.find((item) => item.id === userId)
  if (!user) return Response.json({ detail: 'User not found' }, { status: 404 })
  if (user.status !== 'invited') {
    return Response.json({ detail: 'User is not invited' }, { status: 400 })
  }
  const updated = { ...user, invited_at: '2026-12-15T11:00:00+00:00' }
  directory = directory.map((item) => (item.id === userId ? updated : item))
  return Response.json(updated)
}

/**
 * Fake POST /users/{id}/deactivate: 404 unknown user, 400 already deactivated,
 * 409 last active Workflow Admin, else the user (without invited_at, as the API sends it).
 */
const deactivate = (userId: string): Response => {
  const user = directory.find((item) => item.id === userId)
  if (!user) return Response.json({ detail: 'User not found' }, { status: 404 })
  if (user.status === 'deactivated') {
    return Response.json({ detail: 'User is already deactivated' }, { status: 400 })
  }
  const isLastAdmin =
    user.role === 'workflow_admin' &&
    !directory.some(
      (item) => item.id !== userId && item.role === 'workflow_admin' && item.status === 'active',
    )
  if (isLastAdmin) {
    return Response.json(
      { detail: 'Cannot deactivate the last active Workflow Administrator.' },
      { status: 409 },
    )
  }
  const updated = { ...user, status: 'deactivated' }
  directory = directory.map((item) => (item.id === userId ? updated : item))
  return Response.json({ ...updated, invited_at: undefined })
}

/**
 * Fake POST /users/{id}/activate: 404 unknown user, 400 not deactivated. A user
 * who never accepted their invitation (invited_at set, never signed in) returns
 * to invited with a fresh invitation; anyone else to active.
 */
const activate = (userId: string): Response => {
  const user = directory.find((item) => item.id === userId)
  if (!user) return Response.json({ detail: 'User not found' }, { status: 404 })
  if (user.status !== 'deactivated') {
    return Response.json({ detail: 'User is not deactivated' }, { status: 400 })
  }
  const neverAccepted = user.invited_at !== null && user.last_login_at === null
  const updated = neverAccepted
    ? { ...user, status: 'invited', invited_at: '2026-12-16T09:00:00+00:00' }
    : { ...user, status: 'active' }
  directory = directory.map((item) => (item.id === userId ? updated : item))
  return Response.json({ ...updated, invited_at: undefined })
}

const userActions: Record<string, (userId: string) => Response> = {
  'resend-invitation': resendInvitation,
  deactivate,
  activate,
}

const mockUsersResponse = (url: URL, init?: RequestInit): Response => {
  const action = url.pathname.match(/^\/users\/([^/]+)\/([^/]+)$/)
  if (action && init?.method === 'POST' && action[2] in userActions)
    return userActions[action[2]](decodeURIComponent(action[1]))
  if (url.pathname === '/users/roles') return Response.json(apiRoles)
  if (url.pathname === '/users/invitations' && init?.method === 'POST')
    return createInvitation(init)
  const role = url.searchParams.get('role')
  const status = url.searchParams.get('status')
  const page = Number(url.searchParams.get('page'))
  const pageSize = Number(url.searchParams.get('page_size'))
  const matching = directory.filter(
    (user) => (!role || user.role === role) && (!status || user.status === status),
  )
  return Response.json({
    items: matching.slice((page - 1) * pageSize, page * pageSize),
    total: matching.length,
    page,
    page_size: pageSize,
    total_pages: Math.max(1, Math.ceil(matching.length / pageSize)),
  })
}

const mockUsersApi = (respond: (url: URL, init?: RequestInit) => Response = mockUsersResponse) => {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) =>
    respond(new URL(String(input), 'http://app'), init),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const requestUrls = (fetchMock: ReturnType<typeof mockUsersApi>) =>
  fetchMock.mock.calls.map(([input]) => new URL(String(input), 'http://app'))

/** Query strings of the GET /users requests made so far. */
const usersQueries = (fetchMock: ReturnType<typeof mockUsersApi>) =>
  requestUrls(fetchMock)
    .filter((url) => url.pathname === '/users')
    .map((url) => url.search)

const rolesRequests = (fetchMock: ReturnType<typeof mockUsersApi>) =>
  requestUrls(fetchMock).filter((url) => url.pathname === '/users/roles').length

const renderPage = async () => {
  render(
    <>
      <UsersPage />
      <Toaster />
    </>,
  )
  // Rows appear once the request resolves.
  await screen.findByText('alex.rivera@acme.com')
}

const openInvite = () =>
  // The toolbar button; the empty state may render a second one.
  fireEvent.click(screen.getAllByRole('button', { name: 'Invite user' })[0])

const fillInvite = (dialog: HTMLElement, name: string, email: string) => {
  fireEvent.change(within(dialog).getByLabelText(/^Name/), { target: { value: name } })
  fireEvent.change(within(dialog).getByLabelText(/^Email/), { target: { value: email } })
}

const tableRows = () => within(screen.getByRole('table', { name: 'Users' })).getAllByRole('row')

describe('UsersPage', () => {
  beforeEach(() => {
    directory = [...seedUsers]
    // Roles are cached per session; start each test signed-in fresh.
    useRoleOptionsStore.setState({ roles: [], status: 'idle', error: undefined })
  })

  afterEach(() => {
    act(() => useToastStore.getState().clear())
    vi.unstubAllGlobals()
  })

  /**
   * @test
   * Loads the first page from GET /users and shows each user's API fields.
   */
  it('renders the first page of users from the API', async () => {
    const fetchMock = mockUsersApi()
    await renderPage()

    expect(usersQueries(fetchMock)).toEqual(['?page=1&page_size=10'])
    expect(rolesRequests(fetchMock)).toBe(1)
    const alex = screen.getByText('Alex Rivera').closest('tr')!
    expect(alex).toHaveTextContent('Workflow Admin')
    expect(alex).toHaveTextContent('Active')
    expect(alex).toHaveTextContent('31 Oct 2026, 08:12')
    // No display name: falls back to the username.
    expect(screen.getByText('morgan.chen')).toBeInTheDocument()
    expect(tableRows()).toHaveLength(11) // header + 10
    expect(screen.getByText('Showing 1–10 of 25')).toBeInTheDocument()
  })

  /**
   * @test
   * Next page asks the server for page 2.
   */
  it('pages through the users on the server', async () => {
    const fetchMock = mockUsersApi()
    await renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Next' }))

    expect(await screen.findByText('user11@acme.com')).toBeInTheDocument()
    expect(screen.queryByText('alex.rivera@acme.com')).not.toBeInTheDocument()
    expect(screen.getByText('Showing 11–20 of 25')).toBeInTheDocument()
    expect(usersQueries(fetchMock).at(-1)).toBe('?page=2&page_size=10')
  })

  /**
   * @test
   * The role and status filters are sent to the server and reset to page 1.
   */
  it('filters by role on the server', async () => {
    const fetchMock = mockUsersApi()
    await renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    await screen.findByText('user11@acme.com')

    fireEvent.click(screen.getByRole('combobox', { name: 'Role' }))
    fireEvent.click(screen.getByRole('option', { name: 'Workflow Admin' }))

    await waitFor(() => expect(tableRows()).toHaveLength(2))
    expect(screen.getByText('Alex Rivera')).toBeInTheDocument()
    expect(usersQueries(fetchMock).at(-1)).toBe('?page=1&page_size=10&role=workflow_admin')
  })

  /**
   * @test
   * Search narrows the loaded page without another request.
   */
  it('searches within the loaded page', async () => {
    const fetchMock = mockUsersApi()
    await renderPage()

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search users' }), {
      target: { value: 'sam' },
    })

    await waitFor(() => expect(screen.queryByText('Alex Rivera')).not.toBeInTheDocument())
    expect(screen.getByText('Sam Okonkwo')).toBeInTheDocument()
    expect(usersQueries(fetchMock)).toHaveLength(1)
  })

  /**
   * @test
   * A failed request shows the API's message and a retry that loads again.
   */
  it('shows the API error and retries', async () => {
    mockUsersApi(() => Response.json({ detail: 'Workflow Admin only.' }, { status: 403 }))
    render(<UsersPage />)

    expect(await screen.findByText('Workflow Admin only.')).toBeInTheDocument()

    mockUsersApi()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('alex.rivera@acme.com')).toBeInTheDocument()
  })

  /**
   * @test
   * Deactivate posts to /users/{id}/deactivate, replaces the row with the API's
   * user and shows a toast, without reloading the page.
   */
  it('deactivates a user through the API', async () => {
    const fetchMock = mockUsersApi()
    await renderPage()

    const deactivateSam = screen.getByRole('button', { name: 'Deactivate: Sam Okonkwo' })
    fireEvent.click(deactivateSam)
    expect(deactivateSam).toBeDisabled()

    expect(await screen.findByRole('status')).toHaveTextContent(
      'User deactivatedsam.okonkwo@acme.com can no longer sign in.',
    )
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/users\/user-2\/deactivate$/),
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    )
    const sam = screen.getByText('Sam Okonkwo').closest('tr')!
    expect(sam).toHaveTextContent('Deactivated')
    expect(within(sam).getByRole('button', { name: 'Activate: Sam Okonkwo' })).toBeEnabled()
    expect(usersQueries(fetchMock)).toHaveLength(1)
  })

  /**
   * @test
   * 409 (last active Workflow Admin) shows the API's message and leaves the row
   * as it was: it is not out of date, so no reload.
   */
  it('keeps the last active Workflow Admin', async () => {
    const fetchMock = mockUsersApi()
    await renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Deactivate: Alex Rivera' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Cannot deactivate the last active Workflow Administrator.',
    )
    const alex = screen.getByText('Alex Rivera').closest('tr')!
    expect(alex).toHaveTextContent('Active')
    expect(within(alex).getByRole('button', { name: 'Deactivate: Alex Rivera' })).toBeEnabled()
    expect(usersQueries(fetchMock)).toHaveLength(1)
  })

  /**
   * @test
   * 400 (already deactivated elsewhere) shows the API's message and reloads,
   * so the row shows the user's real status.
   */
  it('reloads when a deactivate finds the row out of date', async () => {
    const fetchMock = mockUsersApi()
    await renderPage()
    directory = directory.map((user) =>
      user.id === 'user-3' ? { ...user, status: 'deactivated' } : user,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Deactivate: morgan.chen' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('User is already deactivated')
    await waitFor(() => expect(usersQueries(fetchMock)).toHaveLength(2))
    const morgan = screen.getByText('morgan.chen').closest('tr')!
    await waitFor(() => expect(morgan).toHaveTextContent('Deactivated'))
  })

  /**
   * @test
   * Activate posts to /users/{id}/activate and a user who had signed in before
   * is active again, without reloading the page.
   */
  it('activates a user through the API', async () => {
    directory = directory.map((user) =>
      user.id === 'user-1' ? { ...user, status: 'deactivated' } : user,
    )
    const fetchMock = mockUsersApi()
    await renderPage()

    const activateAlex = screen.getByRole('button', { name: 'Activate: Alex Rivera' })
    fireEvent.click(activateAlex)
    expect(activateAlex).toBeDisabled()

    expect(await screen.findByRole('status')).toHaveTextContent(
      'User activatedalex.rivera@acme.com can sign in again.',
    )
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/users\/user-1\/activate$/),
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    )
    const alex = screen.getByText('Alex Rivera').closest('tr')!
    expect(alex).toHaveTextContent('Active')
    expect(within(alex).getByRole('button', { name: 'Deactivate: Alex Rivera' })).toBeEnabled()
    expect(usersQueries(fetchMock)).toHaveLength(1)
  })

  /**
   * @test
   * A user deactivated before accepting their invitation comes back as invited,
   * and the toast says a new invitation was sent.
   */
  it('reinvites a user who never accepted their invitation', async () => {
    directory = directory.map((user) =>
      user.id === 'user-2'
        ? { ...user, status: 'deactivated', invited_at: '2026-12-01T09:00:00+00:00' }
        : user,
    )
    mockUsersApi()
    await renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Activate: Sam Okonkwo' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'User reactivatedA new invitation was sent to sam.okonkwo@acme.com.',
    )
    const sam = screen.getByText('Sam Okonkwo').closest('tr')!
    expect(sam).toHaveTextContent('Invited')
    expect(within(sam).getByRole('button', { name: 'Resend invite: Sam Okonkwo' })).toBeEnabled()
  })

  /**
   * @test
   * 400 (activated elsewhere meanwhile) shows the API's message and reloads.
   */
  it('reloads when an activate finds the row out of date', async () => {
    directory = directory.map((user) =>
      user.id === 'user-3' ? { ...user, status: 'deactivated' } : user,
    )
    const fetchMock = mockUsersApi()
    await renderPage()
    directory = directory.map((user) =>
      user.id === 'user-3' ? { ...user, status: 'active' } : user,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Activate: morgan.chen' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('User is not deactivated')
    await waitFor(() => expect(usersQueries(fetchMock)).toHaveLength(2))
    const morgan = screen.getByText('morgan.chen').closest('tr')!
    await waitFor(() => expect(morgan).toHaveTextContent('Active'))
  })

  /**
   * @test
   * The role dropdown lists the API's roles in its order, defaults to the first,
   * and the roles are not fetched again when the dialog opens.
   */
  it('offers the roles from GET /users/roles', async () => {
    const fetchMock = mockUsersApi()
    await renderPage()
    openInvite()
    const dialog = screen.getByRole('dialog', { name: 'Invite user' })

    const roleDropdown = within(dialog).getByRole('combobox', { name: /^Role/ })
    expect(roleDropdown).toHaveTextContent('Business User')
    fireEvent.click(roleDropdown)
    expect(
      within(dialog)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(apiRoles.map(({ label }) => label))
    fireEvent.click(within(dialog).getByRole('option', { name: 'Business Manager' }))
    fillInvite(dialog, 'Ra', 'ra@gmail.com')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Send invitation' }))

    await screen.findByRole('status', {}, { timeout: 2000 })
    expect(tableRows()[1]).toHaveTextContent('Business Manager')
    expect(rolesRequests(fetchMock)).toBe(1)
  })

  /**
   * @test
   * If the roles fail to load, the dialog says so, blocks sending, and can retry.
   */
  it('handles a roles error in the invite dialog', async () => {
    let rolesFail = true
    mockUsersApi((url) =>
      url.pathname === '/users/roles' && rolesFail
        ? Response.json({ detail: 'Workflow Admin role required' }, { status: 403 })
        : mockUsersResponse(url),
    )
    await renderPage()
    openInvite()
    const dialog = screen.getByRole('dialog', { name: 'Invite user' })

    expect(await within(dialog).findByText('Workflow Admin role required')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Send invitation' })).toBeDisabled()

    rolesFail = false
    fireEvent.click(within(dialog).getByRole('button', { name: 'Try again' }))
    await waitFor(() =>
      expect(within(dialog).getByRole('combobox', { name: /^Role/ })).toHaveTextContent(
        'Business User',
      ),
    )
    expect(within(dialog).getByRole('button', { name: 'Send invitation' })).toBeEnabled()
  })

  /**
   * @test
   * Name and email are required: submitting empty shows both errors and keeps the dialog open.
   */
  it('requires a name and an email', async () => {
    mockUsersApi()
    await renderPage()
    openInvite()
    const dialog = screen.getByRole('dialog', { name: 'Invite user' })
    expect(within(dialog).getByPlaceholderText('Enter name')).toBeInTheDocument()
    expect(within(dialog).getByPlaceholderText('Enter email')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Send invitation' }))
    const alerts = await within(dialog).findAllByRole('alert')
    expect(alerts.map((alert) => alert.textContent)).toEqual([
      'Enter a name.',
      'Enter an email address.',
    ])
    expect(within(dialog).getByLabelText(/^Name/)).toHaveFocus()
  })

  /**
   * @test
   * An invalid email shows an error and keeps the dialog open.
   */
  it('validates the invite email', async () => {
    mockUsersApi()
    await renderPage()
    openInvite()
    const dialog = screen.getByRole('dialog', { name: 'Invite user' })
    fillInvite(dialog, 'Ra', 'not-an-email')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Send invitation' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('valid email')
  })

  /**
   * @test
   * Send invitation posts to /users/invitations, closes the dialog, shows a
   * toast and reloads page 1 from the server (newest first).
   */
  it('invites a user through the API', async () => {
    const fetchMock = mockUsersApi()
    await renderPage()
    openInvite()
    const dialog = screen.getByRole('dialog', { name: 'Invite user' })
    fillInvite(dialog, ' Ra Kumar ', ' ra@gmail.com ')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Send invitation' }))

    const toastItem = await screen.findByRole('status')
    expect(toastItem).toHaveTextContent('Invitation sent')
    expect(toastItem).toHaveTextContent('ra@gmail.com was invited.')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    const invite = fetchMock.mock.calls.find(([input]) =>
      String(input).endsWith('/users/invitations'),
    )
    expect(invite?.[1]).toMatchObject({
      method: 'POST',
      body: JSON.stringify({ email: 'ra@gmail.com', role: 'employee', display_name: 'Ra Kumar' }),
    })

    // The list is reloaded from the server: the new user first, totals updated.
    await waitFor(() => expect(usersQueries(fetchMock)).toHaveLength(2))
    expect(await screen.findByText('Showing 1–10 of 26')).toBeInTheDocument()
    const first = tableRows()[1]
    expect(first).toHaveTextContent('Ra Kumar')
    expect(first).toHaveTextContent('Business User')
    expect(first).toHaveTextContent('Invited')
    expect(tableRows()).toHaveLength(11) // still one page of 10
  })

  /**
   * @test
   * 409 (email already registered) shows under the email field and keeps the dialog open.
   */
  it('shows a duplicate email error', async () => {
    mockUsersApi()
    await renderPage()
    openInvite()
    const dialog = screen.getByRole('dialog', { name: 'Invite user' })
    fillInvite(dialog, 'Alex Two', 'alex.rivera@acme.com')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Send invitation' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Email already registered')
    expect(within(dialog).getByLabelText(/^Email/)).toHaveAttribute('aria-invalid', 'true')
    expect(within(dialog).getByRole('button', { name: 'Send invitation' })).toBeEnabled()
  })

  /**
   * @test
   * A 422 validation error on a field shows under that field; a 403 shows under the form.
   */
  it('maps API validation and permission errors', async () => {
    let reply: Response = Response.json(
      {
        detail: [
          {
            loc: ['body', 'email'],
            msg: 'value is not a valid email address',
            type: 'value_error',
          },
        ],
      },
      { status: 422 },
    )
    mockUsersApi((url, init) =>
      url.pathname === '/users/invitations' ? reply : mockUsersResponse(url, init),
    )
    await renderPage()
    openInvite()
    const dialog = screen.getByRole('dialog', { name: 'Invite user' })
    fillInvite(dialog, 'Ra', 'ra@example.test')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Send invitation' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'value is not a valid email address',
    )
    expect(within(dialog).getByLabelText(/^Email/)).toHaveAttribute('aria-invalid', 'true')

    reply = Response.json({ detail: 'Workflow Admin role required' }, { status: 403 })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Send invitation' }))
    expect(await within(dialog).findByText('Workflow Admin role required')).toBeInTheDocument()
    expect(within(dialog).getByLabelText(/^Email/)).not.toHaveAttribute('aria-invalid')
  })

  /**
   * @test
   * Resend invite posts to /users/{id}/resend-invitation, disables that row's
   * buttons while it runs, and confirms with a toast.
   */
  it('resends an invitation through the API', async () => {
    const fetchMock = mockUsersApi()
    await renderPage()

    const resend = screen.getByRole('button', { name: 'Resend invite: Sam Okonkwo' })
    fireEvent.click(resend)
    expect(resend).toBeDisabled()

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Invitation resentSent again to sam.okonkwo@acme.com.',
    )
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/users\/user-2\/resend-invitation$/),
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    )
    expect(screen.getByRole('button', { name: 'Resend invite: Sam Okonkwo' })).toBeEnabled()
    // No reload needed: the API's updated user replaces the row.
    expect(usersQueries(fetchMock)).toHaveLength(1)
  })

  /**
   * @test
   * A 400 (no longer invited, e.g. accepted meanwhile) shows the API's message
   * and reloads the page, so the row shows the user's real status.
   */
  it('reloads when a resend finds the row out of date', async () => {
    const fetchMock = mockUsersApi()
    await renderPage()
    // Sam accepts the invitation in another tab after the page loaded.
    directory = directory.map((user) =>
      user.id === 'user-2' ? { ...user, status: 'active' } : user,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Resend invite: Sam Okonkwo' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('User is not invited')
    await waitFor(() => expect(usersQueries(fetchMock)).toHaveLength(2))
    const sam = (await screen.findByText('Sam Okonkwo')).closest('tr')!
    await waitFor(() => expect(sam).toHaveTextContent('Active'))
    expect(
      within(sam).queryByRole('button', { name: 'Resend invite: Sam Okonkwo' }),
    ).not.toBeInTheDocument()
  })
})
