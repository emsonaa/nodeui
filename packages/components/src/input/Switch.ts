import { h, useTheme, useFocus, useInput } from '@nodeui/core'
import type { VNode } from '@nodeui/core'

interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  disabled?: boolean
  /** Labels for on/off state. Default: ['ON', 'OFF']. */
  labels?: [string, string]
}

/**
 * A toggle switch.
 *
 * @example
 * h(Switch, { checked: enabled, onChange: setEnabled, label: 'Dark mode' })
 */
export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  labels = ['ON', 'OFF'],
}: SwitchProps): VNode {
  const theme = useTheme()
  const { focused } = useFocus()

  useInput((input, key) => {
    if (!focused || disabled) return
    if (key.name === 'return' || input === ' ') {
      onChange(!checked)
    }
  })

  const trackBg = checked ? theme.colors.primary : theme.colors.surface
  const knob = checked ? '●' : '○'
  const stateLabel = checked ? labels[0] : labels[1]
  const labelColor = disabled ? theme.colors.textMuted : theme.colors.text

  return h('box', {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: focused ? 0 : 0,
  },
    h('box', {
      flexDirection: 'row',
      backgroundColor: trackBg,
      paddingLeft: 1,
      paddingRight: 1,
      borderStyle: focused ? 'single' : 'none',
      borderColor: theme.colors.borderFocus,
    },
      h('text', { color: checked ? theme.colors.textInverse : theme.colors.textMuted }, knob),
      h('text', { color: checked ? theme.colors.textInverse : theme.colors.textMuted }, ` ${stateLabel}`),
    ),
    label
      ? h('text', { color: labelColor }, ` ${label}`)
      : null,
  )
}

Switch.displayName = 'Switch'
