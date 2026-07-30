import { h, useState, useTheme, useFocus, useInput } from '@nodeui/core'
import type { VNode } from '@nodeui/core'

export interface SelectOption<T = string> {
  label: string
  value: T
  description?: string
  disabled?: boolean
}

interface SelectProps<T = string> {
  options: SelectOption<T>[]
  value?: T
  onChange?: (value: T, option: SelectOption<T>) => void
  onSubmit?: (value: T, option: SelectOption<T>) => void
  label?: string
  /** Number of visible options. Default: 5. */
  visibleCount?: number
  width?: number
}

/**
 * A keyboard-navigable select / dropdown list.
 *
 * @example
 * h(Select, {
 *   label: 'Environment',
 *   options: [
 *     { label: 'Production', value: 'prod' },
 *     { label: 'Staging', value: 'staging' },
 *     { label: 'Development', value: 'dev' },
 *   ],
 *   onChange: setEnv,
 * })
 */
export function Select<T = string>({
  options,
  value,
  onChange,
  onSubmit,
  label,
  visibleCount = 5,
  width = 30,
}: SelectProps<T>): VNode {
  const theme = useTheme()
  const { focused, focus } = useFocus()

  const initialIndex = Math.max(0, options.findIndex(o => o.value === value))
  const [cursor, setCursor] = useState(initialIndex)
  const [scrollTop, setScrollTop] = useState(0)

  useInput((_, key) => {
    if (!focused) return

    if (key.name === 'up') {
      const next = Math.max(0, cursor - 1)
      setCursor(next)
      if (next < scrollTop) setScrollTop(next)
      const opt = options[next]
      if (opt && !opt.disabled) onChange?.(opt.value, opt)
    }
    if (key.name === 'down') {
      const next = Math.min(options.length - 1, cursor + 1)
      setCursor(next)
      if (next >= scrollTop + visibleCount) setScrollTop(next - visibleCount + 1)
      const opt = options[next]
      if (opt && !opt.disabled) onChange?.(opt.value, opt)
    }
    if (key.name === 'return') {
      const opt = options[cursor]
      if (opt && !opt.disabled) onSubmit?.(opt.value, opt)
    }
  })

  const visible = options.slice(scrollTop, scrollTop + visibleCount)

  return h('box', { flexDirection: 'column', width },
    label
      ? h('text', { color: theme.colors.textMuted }, label)
      : null,
    h('box', {
      flexDirection: 'column',
      borderStyle: 'single',
      borderColor: focused ? theme.colors.borderFocus : theme.colors.border,
      width,
    },
      ...visible.map((option, i) => {
        const absoluteIndex = scrollTop + i
        const isSelected = absoluteIndex === cursor
        const bg = isSelected ? theme.colors.primary : undefined
        const fg = isSelected ? theme.colors.textInverse : option.disabled ? theme.colors.textMuted : theme.colors.text

        return h('box', {
          key: String(absoluteIndex),
          flexDirection: 'row',
          backgroundColor: bg,
          paddingLeft: 1,
          paddingRight: 1,
        },
          h('text', {}, isSelected ? '›' : ' '),
          h('text', { color: fg }, ` ${option.label}`),
          option.description
            ? h('text', { color: isSelected ? theme.colors.textInverse : theme.colors.textMuted },
                ` — ${option.description}`,
              )
            : null,
        )
      }),
    ),
    options.length > visibleCount
      ? h('text', { color: theme.colors.textMuted },
          `  ${scrollTop + 1}–${Math.min(scrollTop + visibleCount, options.length)} of ${options.length}`,
        )
      : null,
  )
}

Select.displayName = 'Select'
