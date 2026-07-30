import { useEffect } from './useEffect.js'
import type { InputHandler } from '../types.js'

// The global input emitter is set up by the renderer when it takes over stdin.
// Components subscribe here; the renderer calls all active handlers on each keystroke.
const handlers: Set<InputHandler> = new Set()

export function _emitInput(input: string, key: Parameters<InputHandler>[1]): void {
  for (const handler of handlers) {
    handler(input, key)
  }
}

/**
 * Subscribe to keyboard input events. The handler is called on every keystroke.
 * Automatically unsubscribed when the component unmounts.
 *
 * @example
 * useInput((input, key) => {
 *   if (key.name === 'escape') process.exit(0)
 *   if (key.ctrl && input === 'c') process.exit(0)
 * })
 */
export function useInput(handler: InputHandler): void {
  useEffect(() => {
    handlers.add(handler)
    return () => handlers.delete(handler)
  }, [handler])
}
