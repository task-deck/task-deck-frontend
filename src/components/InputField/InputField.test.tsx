import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import InputField from './InputField'

describe('InputField', () => {
  /** Base props for InputField **/
  const baseProps = {
    label: 'Display name',
  }

  /**
   * @test
   * Renders the label and links it to the input.
   */
  it('renders a labelled input', () => {
    render(<InputField {...baseProps} defaultValue="Jordan Lee" />)
    expect(screen.getByLabelText('Display name')).toHaveValue('Jordan Lee')
  })

  /**
   * @test
   * Shows the required marker and sets the native required attribute.
   */
  it('marks the input as required', () => {
    render(<InputField {...baseProps} required />)
    expect(screen.getByText('*')).toBeInTheDocument()
    expect(screen.getByLabelText(/Display name/)).toBeRequired()
  })

  /**
   * @test
   * Shows the error message, flags the input invalid and describes it with the helper text and error.
   */
  it('renders helper text and error with aria wiring', () => {
    render(
      <InputField {...baseProps} helperText="Shown on your profile" error="Name is required" />,
    )
    const input = screen.getByLabelText('Display name')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Shown on your profile Name is required')
    expect(screen.getByRole('alert')).toHaveTextContent('Name is required')
  })

  /**
   * @test
   * Password fields get a Show / Hide toggle that reveals the value.
   */
  it('toggles password visibility', () => {
    render(<InputField {...baseProps} type="password" />)
    const input = screen.getByLabelText('Display name')
    const toggle = screen.getByRole('button', { name: 'Show password' })
    expect(input).toHaveAttribute('type', 'password')

    fireEvent.click(toggle)
    expect(input).toHaveAttribute('type', 'text')
    expect(toggle).toHaveAccessibleName('Hide password')

    fireEvent.click(toggle)
    expect(input).toHaveAttribute('type', 'password')
  })

  /**
   * @test
   * Non-password fields have no toggle.
   */
  it('has no toggle for text fields', () => {
    render(<InputField {...baseProps} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  /**
   * @test
   * Forwards the ref to the native input element.
   */
  it('forwards ref to the input', () => {
    const ref = createRef<HTMLInputElement>()
    render(<InputField {...baseProps} ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLInputElement)
  })
})
