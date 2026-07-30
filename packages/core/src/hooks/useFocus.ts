import { useState } from './useState.js'
import { useEffect } from './useEffect.js'

export interface FocusControls {
  focused: boolean
  focus: () => void
  blur: () => void
}

// Global focus manager — only one element is focused at a time.
let focusedId: symbol | null = null
const focusListeners: Map<symbol, (focused: boolean) => void> = new Map()

function setFocus(id: symbol | null): void {
  if (focusedId === id) return

  if (focusedId !== null) {
    focusListeners.get(focusedId)?.(false)
  }
  focusedId = id
  if (id !== null) {
    focusListeners.get(id)?.(true)
  }
}

/**
 * Gives a component focus management capabilities.
 * Returns the current focus state and imperative controls.
 *
 * @example
 * function Input(props) {
 *   const { focused, focus } = useFocus()
 *   return <Box borderColor={focused ? 'blue' : 'gray'} onClick={focus}>...</Box>
 * }
 */
export function useFocus(): FocusControls {
  const [focused, setFocused] = useState(false)
  const id = useState<symbol>(() => Symbol('focus'))[0]

  useEffect(() => {
    focusListeners.set(id, setFocused)
    return () => {
      focusListeners.delete(id)
      if (focusedId === id) focusedId = null
    }
  }, [id])

  return {
    focused,
    focus: () => setFocus(id),
    blur: () => { if (focusedId === id) setFocus(null) },
  }
}
