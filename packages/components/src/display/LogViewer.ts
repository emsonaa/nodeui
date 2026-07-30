import { h, useState, useEffect, useTheme } from '@nodeui/core'
import type { VNode, Color } from '@nodeui/core'

type LogLevel = 'info' | 'warn' | 'error' | 'debug' | 'success'

export interface LogEntry {
  id?: string | number
  level?: LogLevel
  timestamp?: Date | string
  message: string
  meta?: string
}

interface LogViewerProps {
  logs: LogEntry[]
  /** Number of visible lines. Defaults to 10. */
  height?: number
  /** Auto-scroll to newest log. Default: true. */
  follow?: boolean
  /** Show timestamp column. Default: true. */
  showTimestamp?: boolean
  /** Show log level badge. Default: true. */
  showLevel?: boolean
  /** Total width. */
  width?: number
}

const LEVEL_COLORS: Record<LogLevel, keyof ReturnType<typeof useTheme>['colors']> = {
  info: 'info',
  warn: 'warning',
  error: 'danger',
  debug: 'textMuted',
  success: 'success',
}

const LEVEL_ICONS: Record<LogLevel, string> = {
  info: 'ℹ',
  warn: '⚠',
  error: '✗',
  debug: '·',
  success: '✓',
}

/**
 * A scrollable log viewer with level-colored output.
 *
 * @example
 * h(LogViewer, { logs, follow: true, height: 15 })
 */
export function LogViewer({
  logs,
  height = 10,
  follow = true,
  showTimestamp = true,
  showLevel = true,
  width,
}: LogViewerProps): VNode {
  const theme = useTheme()
  const [scrollOffset, setScrollOffset] = useState(0)

  // Auto-scroll when new logs arrive
  useEffect(() => {
    if (follow && logs.length > height) {
      setScrollOffset(logs.length - height)
    }
  }, [logs.length, follow, height])

  const visible = logs.slice(scrollOffset, scrollOffset + height)

  return h('box', { flexDirection: 'column', height, width },
    ...visible.map((entry, i) => {
      const level = entry.level ?? 'info'
      const levelColor: Color = theme.colors[LEVEL_COLORS[level]]
      const icon = LEVEL_ICONS[level]

      const ts = entry.timestamp
        ? typeof entry.timestamp === 'string'
          ? entry.timestamp
          : entry.timestamp.toISOString().slice(11, 19)
        : ''

      return h('box', { key: String(entry.id ?? i), flexDirection: 'row', alignItems: 'center' },
        showTimestamp && ts
          ? h('text', { color: theme.colors.textMuted }, `${ts} `)
          : null,
        showLevel
          ? h('text', { color: levelColor }, `${icon} `)
          : null,
        h('text', { color: theme.colors.text }, entry.message),
        entry.meta
          ? h('text', { color: theme.colors.textMuted }, ` ${entry.meta}`)
          : null,
      )
    }),
  )
}

LogViewer.displayName = 'LogViewer'
