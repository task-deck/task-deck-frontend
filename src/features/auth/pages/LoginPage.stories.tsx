import type { Meta, StoryObj } from '@storybook/react-vite'
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router'
import { useState } from 'react'
import { routeTree } from '@/routeTree.gen'
import { useAuthStore } from '@/store/auth'
import LoginPage from './LoginPage'

/** Renders the real route tree at /login, so the story includes PublicLayout and the router hooks work. */
function LoginRoute() {
  const [router] = useState(() => {
    useAuthStore.setState({ user: null })
    return createRouter({
      routeTree,
      context: { getAuth: useAuthStore.getState },
      history: createMemoryHistory({ initialEntries: ['/login'] }),
    })
  })

  return <RouterProvider router={router} />
}

const meta = {
  title: 'pages/LoginPage',
  component: LoginPage,
  parameters: {
    layout: 'fullscreen',
  },
  render: () => <LoginRoute />,
} satisfies Meta<typeof LoginPage>

export default meta
type Story = StoryObj<typeof meta>

export const Desktop: Story = {
  globals: { viewport: { value: 'desktop' } },
}

export const Laptop: Story = {
  globals: { viewport: { value: 'laptop' } },
}

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet' } },
}

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
}
