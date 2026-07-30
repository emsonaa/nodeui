import { h, useTheme } from '@nodeui/core'
import type { VNode, Color } from '@nodeui/core'

type TimelineItemStatus = 'done' | 'active' | 'pending' | 'error'

export interface TimelineItem {
  id: string | number
  label: string
  description?: string
  status?: TimelineItemStatus
  timestamp?: string
}

interface TimelineProps {
  items: TimelineItem[]
  width?: number
}

const STATUS_ICONS: Record<TimelineItemStatus, string> = {
  done: '✓',
  active: '●',
  pending: '○',
  error: '✗',
}

/**
 * A vertical timeline for showing a sequence of steps or events.
 *
 * @example
 * h(Timeline, {
 *   items: [
 *     { id: 1, label: 'Build', status: 'done', timestamp: '12:00' },
 *     { id: 2, label: 'Test', status: 'active' },
 *     { id: 3, label: 'Deploy', status: 'pending' },
 *   ]
 * })
 */
export function Timeline({ items, width }: TimelineProps): VNode {
  const theme = useTheme()

  const STATUS_COLORS: Record<TimelineItemStatus, Color> = {
    done: theme.colors.success,
    active: theme.colors.primary,
    pending: theme.colors.textMuted,
    error: theme.colors.danger,
  }

  return h('box', { flexDirection: 'column', width },
    ...items.map((item, i) => {
      const status = item.status ?? 'pending'
      const icon = STATUS_ICONS[status]
      const color = STATUS_COLORS[status]
      const isLast = i === items.length - 1

      return h('box', { key: String(item.id), flexDirection: 'column' },
        h('box', { flexDirection: 'row', alignItems: 'center' },
          h('text', { color }, icon),
          h('text', { color: theme.colors.text, bold: status === 'active' }, ` ${item.label}`),
          item.timestamp
            ? h('box', { flex: 1, flexDirection: 'row', justifyContent: 'flex-end' },
                h('text', { color: theme.colors.textMuted }, item.timestamp),
              )
            : null,
        ),
        item.description
          ? h('box', { flexDirection: 'row', marginBottom: 1 },
              h('text', { color: isLast ? 'transparent' : theme.colors.border }, '│'),
              h('text', { color: theme.colors.textMuted }, `  ${item.description}`),
            )
          : !isLast
            ? h('text', { color: theme.colors.border }, '│')
            : null,
      )
    }),
  )
}

Timeline.displayName = 'Timeline'
