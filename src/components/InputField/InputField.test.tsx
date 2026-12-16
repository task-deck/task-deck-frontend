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
   * Password fields get an eye toggle inside the input that reveals the value.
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
   * Controlled: the toggle reports clicks and follows the passwordVisible prop.
   */
  it('lets the parent control password visibility', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <InputField
        {...baseProps}
        type="password"
        passwordVisible={false}
        onPasswordVisibleChange={onChange}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(onChange).toHaveBeenCalledWith(true)

    rerender(
      <InputField
        {...baseProps}
        type="password"
        passwordVisible
        onPasswordVisibleChange={onChange}
      />,
    )
    expect(screen.getByLabelText('Display name')).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeInTheDocument()
  })

  /**
   * @test
   * passwordToggle={false} leaves a password field without the eye.
   */
  it('can hide the password toggle', () => {
    render(<InputField {...baseProps} type="password" passwordToggle={false} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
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
