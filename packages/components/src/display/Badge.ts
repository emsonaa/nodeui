import { h, useTheme } from '@nodeui/core'
import type { VNode, Color } from '@nodeui/core'

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary'

interface BadgeProps {
  variant?: BadgeVariant
  /** Override background color. */
  color?: Color
  /** Override text color. */
  textColor?: Color
  children?: string | number
}

const VARIANT_COLORS: Record<BadgeVariant, keyof ReturnType<typeof useTheme>['colors']> = {
  default: 'surface',
  primary: 'primary',
  secondary: 'secondary',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
}

/**
 * A small colored badge for status indicators and labels.
 *
 * @example
 * h(Badge, { variant: 'success' }, 'Running')
 * h(Badge, { variant: 'danger' }, 'Failed')
 * h(Badge, { color: '#7c3aed' }, 'Custom')
 */
export function Badge({
  variant = 'default',
  color,
  textColor,
  children,
}: BadgeProps): VNode {
  const theme = useTheme()
  const bg = color ?? theme.colors[VARIANT_COLORS[variant]]
  const fg = textColor ?? theme.colors.textInverse

  return h('box', { paddingLeft: 1, paddingRight: 1, backgroundColor: bg },
    h('text', { color: fg, bold: true }, String(children ?? '')),
  )
}

Badge.displayName = 'Badge'
