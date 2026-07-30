import { h, useState, useEffect, useTheme } from '@nodeui/core'
import type { VNode, Color } from '@nodeui/core'

interface SpinnerProps {
  /** Label shown after the spinner. */
  label?: string
  /** Spinner color. Defaults to theme.colors.primary. */
  color?: Color
  /** Custom frame array. Defaults to theme spinner frames. */
  frames?: string[]
  /** Frame interval in ms. Defaults to theme spinner interval. */
  interval?: number
}

/**
 * An animated spinner for loading states.
 *
 * @example
 * h(Spinner, { label: 'Loading...' })
 * h(Spinner, { color: '#22c55e', label: 'Deploying' })
 */
export function Spinner({ label, color, frames, interval }: SpinnerProps): VNode {
  const theme = useTheme()
  const spinnerFrames = frames ?? theme.spinner.frames
  const spinnerInterval = interval ?? theme.spinner.interval

  const [frame, setFrame] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame(f => (f + 1) % spinnerFrames.length)
    }, spinnerInterval)
    return () => clearInterval(timer)
  }, [spinnerFrames, spinnerInterval])

  const spinnerColor = color ?? theme.colors.primary

  return h('box', { flexDirection: 'row', alignItems: 'center' },
    h('text', { color: spinnerColor }, spinnerFrames[frame] ?? ''),
    label ? h('text', { color: theme.colors.text }, ` ${label}`) : null,
  )
}

Spinner.displayName = 'Spinner'
