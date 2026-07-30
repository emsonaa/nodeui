import { useRef, useEffect } from '@nodeui/core'

/**
 * Returns the value from the previous render.
 *
 * @example
 * const prevCount = usePrevious(count)
 * // prevCount is the count from last render
 */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined)

  useEffect(() => {
    ref.current = value
  })

  return ref.current
}
