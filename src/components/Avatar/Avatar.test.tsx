import { render, screen } from '@testing-library/react'
import Avatar from './Avatar'
import styles from './Avatar.module.scss'

describe('Avatar', () => {
  /**
   * @test
   * Shows the initials and stays hidden from screen readers.
   */
  it('renders decorative initials', () => {
    render(<Avatar name="Morgan Chen" />)

    expect(screen.getByText('MC')).toHaveAttribute('aria-hidden', 'true')
  })

  /**
   * @test
   * A custom class goes next to the avatar styles.
   */
  it('applies a custom class', () => {
    render(<Avatar name="Morgan Chen" className="custom" />)

    expect(screen.getByText('MC')).toHaveClass(styles.avatar, 'custom')
  })
})
