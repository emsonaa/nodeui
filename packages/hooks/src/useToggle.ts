import { useState, useCallback } from '@nodeui/core'

/**
 * Boolean toggle state.
 *
 * @example
 * const [open, toggle, setOpen] = useToggle(false)
 * h(Button, { onClick: toggle }, open ? 'Hide' : 'Show')
 */
export function useToggle(initial = false): [boolean, () => void, (v: boolean) => void] {
  const [value, setValue] = useState(initial)
  const toggle = useCallback(() => setValue(v => !v), [])
  return [value, toggle, setValue]
}
