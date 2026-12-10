import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  type StaticDataRouteOption,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { brand } from '@/constants/strings'
import { useRouteHeader } from './useRouteHeader'

function HeaderProbe() {
  const { title, breadcrumbs = [] } = useRouteHeader()
  return <p>{[title, ...breadcrumbs.map(({ label }) => label)].join(' > ')}</p>
}

/** Renders a parent route with `child` below it, at the child's URL. */
const renderChild = (
  child: StaticDataRouteOption & { loader?: () => unknown },
  parent: StaticDataRouteOption = { header: { title: 'Parent' } },
) => {
  const rootRoute = createRootRoute({ component: HeaderProbe })
  const parentRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/parent',
    staticData: parent,
  })
  const { loader, ...staticData } = child
  const childRoute = createRoute({
    getParentRoute: () => parentRoute,
    path: 'child',
    loader,
    staticData,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([parentRoute.addChildren([childRoute])]),
    history: createMemoryHistory({ initialEntries: ['/parent/child'] }),
  })
  render(<RouterProvider router={router} />)
}

describe('useRouteHeader', () => {
  /**
   * @test
   * The deepest route with a header wins.
   */
  it('reads the header of the deepest route', async () => {
    renderChild({ header: { title: 'Child', breadcrumbs: [{ label: 'Details' }] } })

    expect(await screen.findByText('Child > Details')).toBeInTheDocument()
  })

  /**
   * @test
   * A route without a header keeps its parent's.
   */
  it('falls back to the parent route', async () => {
    renderChild({})

    expect(await screen.findByText('Parent')).toBeInTheDocument()
  })

  /**
   * @test
   * A header function can use the route's loaded data.
   */
  it('builds the header from loader data', async () => {
    renderChild({
      loader: () => ({ name: 'Oracle EBS Report Automation' }),
      header: ({ loaderData }) => ({ title: loaderData.name }),
    })

    expect(await screen.findByText('Oracle EBS Report Automation')).toBeInTheDocument()
  })

  /**
   * @test
   * Without any header the brand name is shown.
   */
  it('falls back to the brand name', async () => {
    renderChild({}, {})

    expect(await screen.findByText(brand.name)).toBeInTheDocument()
  })
})
