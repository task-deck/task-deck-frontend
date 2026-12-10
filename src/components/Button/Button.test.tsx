import { fireEvent, render, screen } from '@testing-library/react'
import { ArrowRight, Save } from 'lucide-react'
import { createRef } from 'react'
import Button from './Button'
import styles from './Button.module.scss'

describe('Button', () => {
  /**
   * @test
   * Renders a primary, non-submitting button by default.
   */
  it('defaults to a primary type="button"', () => {
    render(<Button>Save preferences</Button>)
    const button = screen.getByRole('button', { name: 'Save preferences' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass(styles.button, styles.primary)
  })

  /**
   * @test
   * Applies the variant, fullWidth and custom classes.
   */
  it('combines variant, modifier and custom classes', () => {
    render(
      <Button variant="secondary" fullWidth className="custom">
        Forgot password
      </Button>,
    )
    expect(screen.getByRole('button')).toHaveClass(styles.secondary, styles.fullWidth, 'custom')
  })

  /**
   * @test
   * Calls onClick, and does not call it while disabled.
   */
  it('handles clicks and respects disabled', () => {
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Save</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <Button onClick={onClick} disabled>
        Save
      </Button>,
    )
    fireEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  /**
   * @test
   * Allows overriding the type to submit a form.
   */
  it('accepts type="submit"', () => {
    render(<Button type="submit">Save</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  /**
   * @test
   * Renders decorative icons before and after the label.
   */
  it('renders start and end icons around the label', () => {
    render(
      <Button startIcon={Save} endIcon={ArrowRight}>
        Save
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Save' })
    const icons = button.querySelectorAll('svg[aria-hidden="true"]')
    expect(icons).toHaveLength(2)
    expect(button.firstChild).toBe(icons[0])
    expect(button.lastChild).toBe(icons[1])
  })

  /**
   * @test
   * Loading shows a spinner in place of the start icon, marks the button busy and blocks clicks.
   */
  it('shows a spinner and blocks clicks while loading', () => {
    const onClick = vi.fn()
    render(
      <Button startIcon={Save} loading onClick={onClick}>
        Save
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toHaveClass(styles.loading)
    expect(button.querySelectorAll('svg')).toHaveLength(1)
    expect(button.querySelector(`.${styles.spinner}`)).toBeInTheDocument()

    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  /**
   * @test
   * Forwards the ref to the native button element.
   */
  it('forwards ref to the button', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Button ref={ref}>Save</Button>)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })
})
