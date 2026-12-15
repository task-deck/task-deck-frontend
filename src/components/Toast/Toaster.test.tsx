import { act, fireEvent, render, screen } from '@testing-library/react'
import { toast, useToastStore } from '@/store/toast'
import Toaster from './Toaster'

describe('Toaster', () => {
  afterEach(() => {
    act(() => useToastStore.getState().clear())
    vi.useRealTimers()
  })

  /**
   * @test
   * A toast raised from outside React shows its title and message.
   */
  it('shows a toast raised with the toast helper', () => {
    render(<Toaster />)
    act(() => {
      toast.success('Invitation sent', 'ra@gmail.com was invited.')
    })
    const item = screen.getByRole('status')
    expect(item).toHaveTextContent('Invitation sent')
    expect(item).toHaveTextContent('ra@gmail.com was invited.')
  })

  /**
   * @test
   * Danger toasts use role="alert" so screen readers announce them immediately.
   */
  it('announces danger toasts as alerts', () => {
    render(<Toaster />)
    act(() => {
      toast.danger('Could not update')
    })
    expect(screen.getByRole('alert')).toHaveTextContent('Could not update')
  })

  /**
   * @test
   * The close button removes the toast.
   */
  it('dismisses a toast from its close button', () => {
    render(<Toaster />)
    act(() => {
      toast.info('Saved')
    })
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))
    expect(screen.queryByText('Saved')).not.toBeInTheDocument()
  })

  /**
   * @test
   * Toasts close themselves after their duration, but not while hovered.
   */
  it('auto-dismisses after the duration and pauses on hover', () => {
    vi.useFakeTimers()
    render(<Toaster />)
    act(() => {
      toast.success('Done', undefined, { duration: 1000 })
    })
    const item = screen.getByRole('status')

    fireEvent.mouseEnter(item)
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByText('Done')).toBeInTheDocument()

    fireEvent.mouseLeave(item)
    act(() => vi.advanceTimersByTime(1000))
    expect(screen.queryByText('Done')).not.toBeInTheDocument()
  })

  /**
   * @test
   * Only the newest MAX_TOASTS toasts are kept.
   */
  it('caps the number of visible toasts', () => {
    render(<Toaster />)
    act(() => {
      for (let index = 1; index <= 6; index++) toast.info(`Toast ${index}`)
    })
    expect(screen.getAllByRole('status')).toHaveLength(4)
    expect(screen.queryByText('Toast 1')).not.toBeInTheDocument()
    expect(screen.getByText('Toast 6')).toBeInTheDocument()
  })
})
