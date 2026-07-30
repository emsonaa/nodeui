import { h, useState, useTheme, useFocus, useInput } from '@nodeui/core'
import type { VNode, Color } from '@nodeui/core'

interface InputProps {
  /** Current value (controlled). */
  value: string
  /** Called on every keystroke with the new value. */
  onChange: (value: string) => void
  /** Called when Enter is pressed. */
  onSubmit?: (value: string) => void
  /** Label shown above the input. */
  label?: string
  /** Placeholder shown when value is empty. */
  placeholder?: string
  /** Mask characters (e.g. for passwords). Use '*'. */
  mask?: string
  /** Disable the input. */
  disabled?: boolean
  /** Total width. */
  width?: number
  /** Border color override. */
  borderColor?: Color
}

/**
 * A single-line text input with cursor, placeholder, and label support.
 *
 * @example
 * const [name, setName] = useState('')
 * h(Input, {
 *   label: 'Your name',
 *   value: name,
 *   onChange: setName,
 *   onSubmit: () => handleSubmit(),
 * })
 */
export function Input({
  value,
  onChange,
  onSubmit,
  label,
  placeholder,
  mask,
  disabled = false,
  width = 30,
  borderColor,
}: InputProps): VNode {
  const theme = useTheme()
  const { focused, focus } = useFocus()
  const [cursorPos, setCursorPos] = useState(value.length)

  useInput((input, key) => {
    if (!focused || disabled) return

    if (key.name === 'return') {
      onSubmit?.(value)
      return
    }
    if (key.name === 'backspace') {
      if (cursorPos > 0) {
        const next = value.slice(0, cursorPos - 1) + value.slice(cursorPos)
        onChange(next)
        setCursorPos(p => p - 1)
      }
      return
    }
    if (key.name === 'delete') {
      const next = value.slice(0, cursorPos) + value.slice(cursorPos + 1)
      onChange(next)
      return
    }
    if (key.name === 'left') {
      setCursorPos(p => Math.max(0, p - 1))
      return
    }
    if (key.name === 'right') {
      setCursorPos(p => Math.min(value.length, p + 1))
      return
    }
    if (key.name === 'home') {
      setCursorPos(0)
      return
    }
    if (key.name === 'end') {
      setCursorPos(value.length)
      return
    }
    // Regular printable character
    if (!key.ctrl && !key.meta && input.length === 1) {
      const next = value.slice(0, cursorPos) + input + value.slice(cursorPos)
      onChange(next)
      setCursorPos(p => p + 1)
    }
  })

  const bColor = focused
    ? (borderColor ?? theme.colors.borderFocus)
    : (borderColor ?? theme.colors.border)

  const displayValue = mask
    ? mask.repeat(value.length)
    : value

  const innerWidth = width - 4 // 2 for border + 2 for padding

  // Insert cursor block at cursor position
  const before = displayValue.slice(0, cursorPos).slice(-innerWidth)
  const atCursor = displayValue[cursorPos] ?? ' '
  const after = displayValue.slice(cursorPos + 1).slice(0, innerWidth - before.length - 1)

  const isEmpty = value.length === 0
  const showPlaceholder = isEmpty && placeholder

  return h('box', { flexDirection: 'column', width },
    label
      ? h('text', { color: theme.colors.textMuted }, label)
      : null,
    h('box', {
      borderStyle: 'single',
      borderColor: bColor,
      width,
      height: 3,
      paddingLeft: 1,
      paddingRight: 1,
      alignItems: 'center',
    },
      showPlaceholder
        ? h('text', { color: theme.colors.textMuted }, placeholder.slice(0, innerWidth))
        : h('box', { flexDirection: 'row' },
            h('text', { color: theme.colors.text }, before),
            focused
              ? h('text', { color: theme.colors.textInverse, backgroundColor: theme.colors.text }, atCursor)
              : h('text', { color: theme.colors.text }, atCursor),
            h('text', { color: theme.colors.text }, after),
          ),
    ),
  )
}

Input.displayName = 'Input'
