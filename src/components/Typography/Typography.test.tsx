import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import Typography, { Body, Heading1, Heading3, Label, Mono } from './Typography'
import styles from './Typography.module.scss'

describe('Typography', () => {
  /**
   * @test
   * Each variant renders its default semantic tag.
   */
  it('renders the default tag for each variant', () => {
    render(
      <>
        <Heading1>Title</Heading1>
        <Heading3>Section</Heading3>
        <Body>Paragraph</Body>
        <Mono>run_8f2a91</Mono>
      </>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Section' })).toBeInTheDocument()
    expect(screen.getByText('Paragraph').tagName).toBe('P')
    expect(screen.getByText('run_8f2a91').tagName).toBe('SPAN')
  })

  /**
   * @test
   * `as` overrides the tag while keeping the variant's style.
   */
  it('renders a different element with `as`', () => {
    render(<Heading1 as="h2">Visually h1, semantically h2</Heading1>)
    expect(screen.getByRole('heading', { level: 2 })).toHaveClass(styles.heading1)
  })

  /**
   * @test
   * Variant, color, truncate and custom classes are combined.
   */
  it('combines variant, modifier and custom classes', () => {
    render(
      <Typography variant="caption" color="muted" truncate className="custom">
        Caption
      </Typography>,
    )
    expect(screen.getByText('Caption')).toHaveClass(
      styles.caption,
      styles.muted,
      styles.truncate,
      'custom',
    )
  })

  /**
   * @test
   * Label renders a <label> that is linked to its control through htmlFor.
   */
  it('links Label to an input', () => {
    render(
      <>
        <Label htmlFor="name">Name</Label>
        <input id="name" />
      </>,
    )
    expect(screen.getByLabelText('Name')).toBeInstanceOf(HTMLInputElement)
  })

  /**
   * @test
   * Forwards the ref to the rendered element.
   */
  it('forwards ref', () => {
    const ref = createRef<HTMLElement>()
    render(<Body ref={ref}>Text</Body>)
    expect(ref.current).toBeInstanceOf(HTMLParagraphElement)
  })
})
