/**
 * Router wrapper for stories of components that use Link. Use it as a decorator:
 * `decorators: [(Story) => <StoryRouter story={Story} />]`
 *
 */

import { RouterProvider } from '@tanstack/react-router'
import { useState, type ComponentType } from 'react'
import { createTestRouter } from './createTestRouter'

export default function StoryRouter({ story: Story }: { story: ComponentType }) {
  const [router] = useState(() => createTestRouter(() => <Story />))

  return <RouterProvider router={router} />
}
