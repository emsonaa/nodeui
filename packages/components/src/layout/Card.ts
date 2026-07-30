import { h, useTheme } from '@nodeui/core'
import type { VNode, Children, Color, LayoutProps } from '@nodeui/core'

interface CardProps extends LayoutProps {
  children?: Children
  backgroundColor?: Color
  /** Padding inside the card. Defaults to 1. */
  padding?: number
}

/**
 * A surface-colored card with default padding.
 * Lighter-weight than Panel — no border title, no border by default.
 * Use for list items, info blocks, and grid cells.
 */
export function Card({ children, backgroundColor, padding = 1, ...layout }: CardProps): VNode {
  const theme = useTheme()
  return h('box', {
    flexDirection: 'column',
    backgroundColor: backgroundColor ?? theme.colors.surface,
    padding,
    ...layout,
  }, children as VNode)
}

Card.displayName = 'Card'
