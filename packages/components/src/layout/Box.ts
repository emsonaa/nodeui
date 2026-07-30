import { h } from '@nodeui/core'
import type { BoxProps, VNode } from '@nodeui/core'

/**
 * The fundamental layout primitive. A Box is a flexbox container.
 * All layout props (flexDirection, padding, margin, width, height, etc.)
 * map directly to Yoga flexbox properties.
 *
 * @example
 * h(Box, { flexDirection: 'row', gap: 1, padding: 1 },
 *   h(Text, {}, 'Left'),
 *   h(Text, {}, 'Right')
 * )
 */
export function Box(props: BoxProps): VNode {
  return h('box', props)
}

Box.displayName = 'Box'
