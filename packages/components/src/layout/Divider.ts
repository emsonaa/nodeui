import { h, useTheme } from '@nodeui/core'
import type { VNode, Color } from '@nodeui/core'

interface DividerProps {
  /** 'horizontal' (default) or 'vertical'. */
  direction?: 'horizontal' | 'vertical'
  /** Character used for the line. */
  char?: string
  /** Line color. Defaults to theme.colors.border. */
  color?: Color
  /** Label shown in the center of a horizontal divider. */
  label?: string
  /** Width (for horizontal) or height (for vertical). */
  size?: number
}

/**
 * A divider line — horizontal or vertical.
 *
 * @example
 * h(Divider)                          // full-width horizontal line
 * h(Divider, { label: 'Settings' })   // labeled divider
 * h(Divider, { direction: 'vertical', size: 10 })
 */
export function Divider({
  direction = 'horizontal',
  char,
  color,
  label,
  size,
}: DividerProps): VNode {
  const theme = useTheme()
  const lineColor = color ?? theme.colors.border

  if (direction === 'vertical') {
    const lineChar = char ?? '│'
    const height = size ?? 1
    return h('box', { flexDirection: 'column', width: 1, height },
      ...Array.from({ length: height }, () =>
        h('text', { color: lineColor }, lineChar),
      ),
    )
  }

  // Horizontal
  const lineChar = char ?? '─'

  if (label) {
    return h('box', { flexDirection: 'row', alignItems: 'center', width: size },
      h('text', { color: lineColor }, lineChar.repeat(2)),
      h('text', { color: theme.colors.textMuted }, ` ${label} `),
      h('box', { flex: 1 },
        h('text', { color: lineColor }, lineChar),
      ),
    )
  }

  return h('box', { width: size, height: 1 },
    h('text', { color: lineColor }, lineChar.repeat(size ?? 1)),
  )
}

Divider.displayName = 'Divider'
