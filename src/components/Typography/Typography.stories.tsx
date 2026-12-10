import type { Meta, StoryObj } from '@storybook/react-vite'
import Typography, { type TypographyVariant } from './Typography'

const variants: TypographyVariant[] = [
  'display',
  'heading1',
  'heading2',
  'heading3',
  'heading4',
  'heading5',
  'heading6',
  'metricValue',
  'brandName',
  'bodyLarge',
  'lead',
  'body',
  'bodySmall',
  'caption',
  'controlText',
  'label',
  'helperText',
  'note',
  'overline',
  'overlineSmall',
  'tableHeader',
  'tag',
  'mono',
  'monoSmall',
  'monoXs',
  'monoLabel',
]

const meta = {
  title: 'components/Typography',
  component: Typography,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: variants, description: 'Text style' },
    color: {
      control: 'select',
      options: [
        undefined,
        'default',
        'secondary',
        'muted',
        'accent',
        'success',
        'warning',
        'danger',
      ],
      description: 'Text color token; inherits when empty',
    },
    truncate: { control: 'boolean', description: 'Clip to one line with an ellipsis' },
    children: { control: 'text' },
  },
  args: {
    variant: 'heading1',
    children: 'Weekend automation runs',
  },
} satisfies Meta<typeof Typography>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      {variants.map((variant) => (
        <div key={variant} style={{ display: 'grid', gap: '0.2rem' }}>
          <Typography variant="monoXs" color="muted">
            {variant}
          </Typography>
          <Typography variant={variant}>Weekend automation runs 1234567890</Typography>
        </div>
      ))}
    </div>
  ),
}
