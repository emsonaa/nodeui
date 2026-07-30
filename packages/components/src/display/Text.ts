import { h } from '@nodeui/core'
import type { TextProps, VNode } from '@nodeui/core'

/**
 * Text component. Renders a string with optional styling.
 * Supports color, bold, italic, underline, dim, inverse, and strikethrough.
 *
 * @example
 * h(Text, { color: '#22c55e', bold: true }, 'Success')
 */
export function Text(props: TextProps): VNode {
  return h('text', props)
}

Text.displayName = 'Text'
