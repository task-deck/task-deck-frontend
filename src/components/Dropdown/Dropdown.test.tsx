import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import Dropdown from './Dropdown'

describe('Dropdown', () => {
  /** Base props for Dropdown **/
  const baseProps = {
    label: 'Status',
    options: [
      { value: '', label: 'All statuses' },
      { value: 'running', label: 'Running' },
      { value: 'failed', label: 'Failed', disabled: true },
      { value: 'queued', label: 'Queued' },
    ],
  }

  const getTrigger = () => screen.getByRole('combobox', { name: 'Status' })
  const keyDown = (key: string, init: Partial<KeyboardEventInit> = {}) =>
    fireEvent.keyDown(getTrigger(), { key, ...init })

  /**
   * @test
   * Shows the selected option label and opens the list on click.
   */
  it('opens the list on click', () => {
    render(<Dropdown {...baseProps} />)
    expect(getTrigger()).toHaveTextContent('All statuses')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    fireEvent.click(getTrigger())
    expect(getTrigger()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('option')).toHaveLength(4)
    expect(screen.getByRole('option', { name: 'All statuses' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  /**
   * @test
   * Clicking an option selects it, calls onChange with the value and closes the list.
   */
  it('selects an option on click', () => {
    const onChange = vi.fn()
    render(<Dropdown {...baseProps} onChange={onChange} />)
    fireEvent.click(getTrigger())
    fireEvent.click(screen.getByRole('option', { name: 'Running' }))

    expect(onChange).toHaveBeenCalledWith('running')
    expect(getTrigger()).toHaveTextContent('Running')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  /**
   * @test
   * Disabled options cannot be picked.
   */
  it('ignores disabled options', () => {
    const onChange = vi.fn()
    render(<Dropdown {...baseProps} onChange={onChange} />)
    fireEvent.click(getTrigger())
    fireEvent.click(screen.getByRole('option', { name: 'Failed' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  /**
   * @test
   * Arrow keys skip disabled options, Enter selects, Escape closes without selecting.
   */
  it('supports keyboard navigation', () => {
    const onChange = vi.fn()
    render(<Dropdown {...baseProps} onChange={onChange} />)

    keyDown('ArrowDown')
    expect(getTrigger()).toHaveAttribute('aria-activedescendant', expect.stringMatching(/-0$/))
    keyDown('ArrowDown')
    keyDown('ArrowDown')
    expect(getTrigger()).toHaveAttribute('aria-activedescendant', expect.stringMatching(/-3$/))
    keyDown('Enter')
    expect(onChange).toHaveBeenCalledWith('queued')

    keyDown('ArrowDown')
    keyDown('Escape')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  /**
   * @test
   * Typing a letter jumps to the first option starting with it.
   */
  it('jumps to an option when typing', () => {
    render(<Dropdown {...baseProps} />)
    keyDown('q')
    expect(screen.getByRole('option', { name: 'Queued' }).id).toBe(
      getTrigger().getAttribute('aria-activedescendant'),
    )
  })

  /**
   * @test
   * Shows the placeholder while no option matches the value.
   */
  it('shows the placeholder', () => {
    render(<Dropdown {...baseProps} options={baseProps.options.slice(1)} placeholder="Pick one" />)
    expect(getTrigger()).toHaveTextContent('Pick one')
  })

  /**
   * @test
   * Controlled value is displayed and not changed internally.
   */
  it('respects a controlled value', () => {
    render(<Dropdown {...baseProps} value="running" onChange={vi.fn()} />)
    fireEvent.click(getTrigger())
    fireEvent.click(screen.getByRole('option', { name: 'Queued' }))
    expect(getTrigger()).toHaveTextContent('Running')
  })

  /**
   * @test
   * Writes the value to a hidden input for form submission.
   */
  it('submits the value through a hidden input', () => {
    const { container } = render(<Dropdown {...baseProps} name="status" defaultValue="queued" />)
    expect(container.querySelector('input[name="status"]')).toHaveValue('queued')
  })

  /**
   * @test
   * Wires helper text and error to the trigger.
   */
  it('renders helper text and error with aria wiring', () => {
    render(<Dropdown {...baseProps} helperText="Filter runs" error="Pick a status" />)
    expect(getTrigger()).toHaveAttribute('aria-invalid', 'true')
    expect(getTrigger()).toHaveAccessibleDescription('Filter runs Pick a status')
  })

  /**
   * @test
   * Forwards the ref to the trigger button.
   */
  it('forwards ref to the trigger', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Dropdown {...baseProps} ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })
})
