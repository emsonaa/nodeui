import { h, useTheme } from '@nodeui/core'
import type { VNode, Color } from '@nodeui/core'

interface ProgressBarProps {
  /** Current value 0–100. */
  value: number
  /** Total width in terminal columns. Defaults to 20. */
  width?: number
  /** Label shown after the bar. */
  label?: string
  /** Show percentage text. Default: true. */
  showPercent?: boolean
  /** Filled bar color. Defaults to theme.colors.primary. */
  color?: Color
  /** Empty bar color. Defaults to theme.colors.surface. */
  trackColor?: Color
  /** Characters used for filled/empty sections. */
  chars?: { filled: string; empty: string }
}

/**
 * A progress bar with optional label and percentage.
 *
 * @example
 * h(ProgressBar, { value: 75 })
 * h(ProgressBar, { value: 42, label: 'Uploading', width: 30 })
 */
export function ProgressBar({
  value,
  width = 20,
  label,
  showPercent = true,
  color,
  trackColor,
  chars = { filled: '█', empty: '░' },
}: ProgressBarProps): VNode {
  const theme = useTheme()
  const pct = Math.min(100, Math.max(0, value))
  const filled = Math.round((pct / 100) * width)
  const empty = width - filled

  const filledColor = color ?? theme.colors.primary
  const emptyColor = trackColor ?? theme.colors.border

  return h('box', { flexDirection: 'row', alignItems: 'center' },
    h('text', { color: filledColor }, chars.filled.repeat(filled)),
    h('text', { color: emptyColor }, chars.empty.repeat(empty)),
    showPercent
      ? h('text', { color: theme.colors.textMuted }, ` ${pct}%`)
      : null,
    label
      ? h('text', { color: theme.colors.text }, ` ${label}`)
      : null,
  )
}

ProgressBar.displayName = 'ProgressBar'
