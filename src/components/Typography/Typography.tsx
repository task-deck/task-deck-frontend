/**
 * Text styles for the whole application. Use a named variant component
 * (Heading1, Body, Overline, Mono, ...) or the base Typography with a `variant`.
 * Every variant renders a sensible default tag, which `as` can override.
 *
 * @example
 * ```tsx
 * import { Heading1, Body, Mono } from '@/components/Typography'
 *
 * export default function Page() {
 *   return (
 *     <>
 *       <Heading1>Automations</Heading1>
 *       <Body color="muted">Runs every weekday at 09:00.</Body>
 *       <Mono>run_8f2a91</Mono>
 *     </>
 *   )
 * }
 * ```
 */

import clsx from 'clsx'
import {
  memo,
  type ElementType,
  type HTMLAttributes,
  type LabelHTMLAttributes,
  type Ref,
} from 'react'
import styles from './Typography.module.scss'

/** Default HTML tag for each variant. Keys match the class names in Typography.module.scss. */
const variantTags = {
  // Display and headings
  display: 'h1',
  heading1: 'h1',
  heading2: 'h2',
  heading3: 'h3',
  heading4: 'h4',
  heading5: 'h5',
  heading6: 'h6',
  metricValue: 'span',
  brandName: 'span',
  // Body text
  bodyLarge: 'p',
  lead: 'p',
  body: 'p',
  bodySmall: 'p',
  caption: 'p',
  // Controls, form labels and help text
  controlText: 'span',
  label: 'label',
  helperText: 'p',
  note: 'p',
  // Uppercase labels
  overline: 'span',
  overlineSmall: 'span',
  tableHeader: 'span',
  tag: 'span',
  // Monospace
  mono: 'span',
  monoSmall: 'span',
  monoXs: 'span',
  monoLabel: 'span',
} as const satisfies Record<string, ElementType>

export type TypographyVariant = keyof typeof variantTags

export type TypographyColor =
  'default' | 'secondary' | 'muted' | 'accent' | 'success' | 'warning' | 'danger'

/**
 * Define the props available for the Typography component.
 */
export interface TypographyProps
  extends HTMLAttributes<HTMLElement>, Pick<LabelHTMLAttributes<HTMLLabelElement>, 'htmlFor'> {
  variant: TypographyVariant
  /** Element to render instead of the variant's default tag. */
  as?: ElementType
  /** Text color token. Inherits from the parent when omitted. */
  color?: TypographyColor
  /** Clip to one line with an ellipsis. */
  truncate?: boolean
  ref?: Ref<HTMLElement>
}

export type TypographyVariantProps = Omit<TypographyProps, 'variant'>

function TypographyBase({ variant, as, color, truncate, className, ...rest }: TypographyProps) {
  const Component = as ?? variantTags[variant]

  return (
    <Component
      className={clsx(
        styles[variant],
        color && styles[color],
        truncate && styles.truncate,
        className,
      )}
      {...rest}
    />
  )
}

const Typography = memo(TypographyBase)
Typography.displayName = 'Typography'

export default Typography

/* Named variants. memo(function Name) keeps Fast Refresh and the React DevTools name working. */

// Display and headings
export const Display = memo(function Display(props: TypographyVariantProps) {
  return <TypographyBase variant="display" {...props} />
})
export const Heading1 = memo(function Heading1(props: TypographyVariantProps) {
  return <TypographyBase variant="heading1" {...props} />
})
export const Heading2 = memo(function Heading2(props: TypographyVariantProps) {
  return <TypographyBase variant="heading2" {...props} />
})
export const Heading3 = memo(function Heading3(props: TypographyVariantProps) {
  return <TypographyBase variant="heading3" {...props} />
})
export const Heading4 = memo(function Heading4(props: TypographyVariantProps) {
  return <TypographyBase variant="heading4" {...props} />
})
export const Heading5 = memo(function Heading5(props: TypographyVariantProps) {
  return <TypographyBase variant="heading5" {...props} />
})
export const Heading6 = memo(function Heading6(props: TypographyVariantProps) {
  return <TypographyBase variant="heading6" {...props} />
})
export const MetricValue = memo(function MetricValue(props: TypographyVariantProps) {
  return <TypographyBase variant="metricValue" {...props} />
})
export const BrandName = memo(function BrandName(props: TypographyVariantProps) {
  return <TypographyBase variant="brandName" {...props} />
})

// Body text
export const BodyLarge = memo(function BodyLarge(props: TypographyVariantProps) {
  return <TypographyBase variant="bodyLarge" {...props} />
})
export const Lead = memo(function Lead(props: TypographyVariantProps) {
  return <TypographyBase variant="lead" {...props} />
})
export const Body = memo(function Body(props: TypographyVariantProps) {
  return <TypographyBase variant="body" {...props} />
})
export const BodySmall = memo(function BodySmall(props: TypographyVariantProps) {
  return <TypographyBase variant="bodySmall" {...props} />
})
export const Caption = memo(function Caption(props: TypographyVariantProps) {
  return <TypographyBase variant="caption" {...props} />
})

// Controls, form labels and help text
export const ControlText = memo(function ControlText(props: TypographyVariantProps) {
  return <TypographyBase variant="controlText" {...props} />
})
export const Label = memo(function Label(props: TypographyVariantProps) {
  return <TypographyBase variant="label" {...props} />
})
export const HelperText = memo(function HelperText(props: TypographyVariantProps) {
  return <TypographyBase variant="helperText" {...props} />
})
export const Note = memo(function Note(props: TypographyVariantProps) {
  return <TypographyBase variant="note" {...props} />
})

// Uppercase labels
export const Overline = memo(function Overline(props: TypographyVariantProps) {
  return <TypographyBase variant="overline" {...props} />
})
export const OverlineSmall = memo(function OverlineSmall(props: TypographyVariantProps) {
  return <TypographyBase variant="overlineSmall" {...props} />
})
export const TableHeader = memo(function TableHeader(props: TypographyVariantProps) {
  return <TypographyBase variant="tableHeader" {...props} />
})
export const Tag = memo(function Tag(props: TypographyVariantProps) {
  return <TypographyBase variant="tag" {...props} />
})

// Monospace
export const Mono = memo(function Mono(props: TypographyVariantProps) {
  return <TypographyBase variant="mono" {...props} />
})
export const MonoSmall = memo(function MonoSmall(props: TypographyVariantProps) {
  return <TypographyBase variant="monoSmall" {...props} />
})
export const MonoXs = memo(function MonoXs(props: TypographyVariantProps) {
  return <TypographyBase variant="monoXs" {...props} />
})
export const MonoLabel = memo(function MonoLabel(props: TypographyVariantProps) {
  return <TypographyBase variant="monoLabel" {...props} />
})
