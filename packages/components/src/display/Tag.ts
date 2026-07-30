import { h, useTheme } from '@nodeui/core'
import type { VNode, Color } from '@nodeui/core'

interface TagProps {
  children: string | number
  color?: Color
  textColor?: Color
  onRemove?: () => void
}

/**
 * A minimal inline tag / chip. Unlike Badge, Tag is dismissible.
 *
 * @example
 * h(Tag, { color: '#6366f1' }, 'nodejs')
 * h(Tag, { onRemove: () => removeTag('nodejs') }, 'nodejs')
 */
export function Tag({ children, color, textColor, onRemove }: TagProps): VNode {
  const theme = useTheme()
  const bg = color ?? theme.colors.surface
  const fg = textColor ?? theme.colors.text

  return h('box', { flexDirection: 'row', backgroundColor: bg, paddingLeft: 1, paddingRight: 1 },
    h('text', { color: fg }, String(children)),
    onRemove
      ? h('text', { color: theme.colors.textMuted }, ' ×')
      : null,
  )
}

Tag.displayName = 'Tag'
