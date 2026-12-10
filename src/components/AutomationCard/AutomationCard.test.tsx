import { fireEvent, render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import AutomationCard from './AutomationCard'
import styles from './AutomationCard.module.scss'

const automation = {
  id: 'oracle-ebs-report',
  name: 'Oracle EBS Report Automation',
  description: 'Prepare a report for a date range.',
  inputs: ['Report name', 'Date from'],
  category: 'Reporting',
  version: '1.2.0',
  status: 'available',
} satisfies ComponentProps<typeof AutomationCard>

describe('AutomationCard', () => {
  /**
   * @test
   * Shows the automation's details, with the name as a heading.
   */
  it('renders the automation details', () => {
    render(<AutomationCard {...automation} />)

    expect(screen.getByRole('heading', { name: automation.name })).toBeInTheDocument()
    expect(screen.getByText(automation.description)).toBeInTheDocument()
    expect(screen.getByText('Reporting')).toBeInTheDocument()
    expect(screen.getByText('v1.2.0')).toBeInTheDocument()
    expect(screen.getByText('Available')).toBeInTheDocument()
  })

  /**
   * @test
   * Up to two inputs are listed in full.
   */
  it('lists two inputs without an ellipsis', () => {
    render(<AutomationCard {...automation} />)

    expect(screen.getByText('You provide:').parentElement).toHaveTextContent(
      'You provide: Report name; Date from',
    )
    expect(screen.getByText('You provide:').parentElement).not.toHaveTextContent('…')
  })

  /**
   * @test
   * More than two inputs are cut off with an ellipsis.
   */
  it('cuts off extra inputs', () => {
    render(<AutomationCard {...automation} inputs={['Report name', 'Date from', 'Date to']} />)

    const summary = screen.getByText('You provide:').parentElement
    expect(summary).toHaveTextContent('You provide: Report name; Date from…')
    expect(summary).not.toHaveTextContent('Date to')
  })

  /**
   * @test
   * The line is left out when nothing has to be provided.
   */
  it('hides the inputs line when there are none', () => {
    render(<AutomationCard {...automation} inputs={[]} />)

    expect(screen.queryByText('You provide:')).not.toBeInTheDocument()
  })

  /**
   * @test
   * Both actions pass the automation id, and each button names its automation.
   */
  it('calls the actions with the automation id', () => {
    const onRun = vi.fn()
    const onViewDetails = vi.fn()
    render(<AutomationCard {...automation} onRun={onRun} onViewDetails={onViewDetails} />)

    fireEvent.click(screen.getByRole('button', { name: `Run ${automation.name}` }))
    fireEvent.click(screen.getByRole('button', { name: `View details ${automation.name}` }))

    expect(onRun).toHaveBeenCalledExactlyOnceWith(automation.id)
    expect(onViewDetails).toHaveBeenCalledExactlyOnceWith(automation.id)
  })

  /**
   * @test
   * An unavailable automation shows why, and can only be viewed.
   */
  it('hides Run while unavailable', () => {
    render(
      <AutomationCard
        {...automation}
        status="unavailable"
        statusNote="Planned maintenance for invoice intake."
      />,
    )

    expect(screen.getByText('Temporarily unavailable')).toBeInTheDocument()
    expect(screen.getByText('Planned maintenance for invoice intake.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Run/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^View details/ })).toBeInTheDocument()
  })

  /**
   * @test
   * A custom class goes on the root element next to the card styles.
   */
  it('applies a custom class', () => {
    render(<AutomationCard {...automation} className="custom" />)

    expect(screen.getByRole('article')).toHaveClass(styles.card, 'custom')
  })
})
