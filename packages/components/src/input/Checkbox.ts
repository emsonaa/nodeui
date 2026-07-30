import { h, useTheme, useFocus, useInput } from '@nodeui/core'
import type { VNode } from '@nodeui/core'

interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  disabled?: boolean
}

/**
 * A toggleable checkbox.
 *
 * @example
 * const [agreed, setAgreed] = useState(false)
 * h(Checkbox, {
 *   checked: agreed,
 *   onChange: setAgreed,
 *   label: 'I agree to the terms',
 * })
 */
export function Checkbox({ checked, onChange, label, disabled = false }: CheckboxProps): VNode {
  const theme = useTheme()
  const { focused } = useFocus()

  useInput((input, key) => {
    if (!focused || disabled) return
    if (key.name === 'return' || input === ' ') {
      onChange(!checked)
    }
  })

  const icon = checked ? '◉' : '○'
  const iconColor = checked ? theme.colors.primary : theme.colors.textMuted
  const labelColor = disabled ? theme.colors.textMuted : theme.colors.text
  const focusBg = focused ? theme.colors.surfaceHover : undefined

  return h('box', {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: focusBg,
    paddingLeft: 1,
    paddingRight: 1,
  },
    h('text', { color: iconColor }, icon),
    label
      ? h('text', { color: labelColor }, ` ${label}`)
      : null,
  )
}

Checkbox.displayName = 'Checkbox'
