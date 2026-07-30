import { h, useTheme } from '@nodeui/core'
import type { VNode, Children, Color, BorderStyle, LayoutProps } from '@nodeui/core'

export interface PanelProps extends LayoutProps {
  /** Title displayed in the top-left of the border. */
  title?: string
  /** Footer text displayed in the bottom-right. */
  footer?: string
  /** Border style. Defaults to 'rounded'. */
  borderStyle?: BorderStyle
  /** Border color. Defaults to theme.colors.border. */
  borderColor?: Color
  /** Content area background color. */
  backgroundColor?: Color
  children?: Children
}

/**
 * A bordered panel with an optional title and footer.
 * The primary container component for grouping related content.
 *
 * @example
 * h(Panel, { title: 'Deployment', width: 60 },
 *   h(ProgressBar, { value: 75 }),
 *   h(Table, { data: servers })
 * )
 */
export function Panel({
  title,
  footer,
  borderStyle = 'rounded',
  borderColor,
  backgroundColor,
  children,
  ...layout
}: PanelProps): VNode {
  const theme = useTheme()
  const bColor = borderColor ?? theme.colors.border

  return h('box', {
    flexDirection: 'column',
    borderStyle,
    borderColor: bColor,
    backgroundColor,
    ...layout,
  },
    // Title bar
    title
      ? h('box', { paddingLeft: 1, paddingRight: 1 },
          h('text', { color: theme.colors.text, bold: true }, title),
        )
      : null,

    // Content area with inner padding
    h('box', {
      flex: 1,
      flexDirection: 'column',
      paddingLeft: 1,
      paddingRight: 1,
      paddingBottom: footer ? 0 : 1,
      paddingTop: title ? 0 : 1,
    }, children as VNode),

    // Footer bar
    footer
      ? h('box', { paddingLeft: 1, paddingRight: 1 },
          h('text', { color: theme.colors.textMuted }, footer),
        )
      : null,
  )
}

Panel.displayName = 'Panel'
