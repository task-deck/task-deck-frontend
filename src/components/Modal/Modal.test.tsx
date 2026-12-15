import { fireEvent, render, screen } from '@testing-library/react'
import Modal from './Modal'

describe('Modal', () => {
  /** Base props for Modal **/
  const baseProps = {
    title: 'Invite user',
    children: <input aria-label="Email" data-autofocus />,
  }

  /**
   * @test
   * Renders nothing inside the dialog while closed.
   */
  it('does not render content when closed', () => {
    render(<Modal {...baseProps} open={false} onClose={vi.fn()} />)
    expect(screen.queryByText('Invite user')).not.toBeInTheDocument()
  })

  /**
   * @test
   * When open, the dialog is named by its title and shows content and footer.
   */
  it('renders title, content and footer when open', () => {
    render(
      <Modal {...baseProps} open onClose={vi.fn()} footer={<button type="button">Send</button>} />,
    )
    const dialog = screen.getByRole('dialog', { name: 'Invite user' })
    expect(dialog).toHaveAttribute('open')
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument()
  })

  /**
   * @test
   * Focus moves to the element marked data-autofocus.
   */
  it('focuses the data-autofocus element', () => {
    render(<Modal {...baseProps} open onClose={vi.fn()} />)
    expect(screen.getByLabelText('Email')).toHaveFocus()
  })

  /**
   * @test
   * The close button, Escape (cancel) and a backdrop click all call onClose.
   */
  it('calls onClose from the close button, Escape and the backdrop', () => {
    const onClose = vi.fn()
    render(<Modal {...baseProps} open onClose={onClose} />)
    const dialog = screen.getByRole('dialog')

    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }))
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    fireEvent.click(dialog)
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  /**
   * @test
   * Clicks inside the content, or on the backdrop with closeOnBackdrop off, keep it open.
   */
  it('ignores content clicks and respects closeOnBackdrop', () => {
    const onClose = vi.fn()
    render(<Modal {...baseProps} open onClose={onClose} closeOnBackdrop={false} />)
    fireEvent.click(screen.getByLabelText('Email'))
    fireEvent.click(screen.getByRole('dialog'))
    expect(onClose).not.toHaveBeenCalled()
  })
})
