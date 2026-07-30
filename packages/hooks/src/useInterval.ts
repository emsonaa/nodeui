import { useEffect, useRef } from '@nodeui/core'

/**
 * Calls a callback at a fixed interval. Cleans up automatically on unmount.
 * The callback always uses the latest closure values (no stale-closure issue).
 *
 * @example
 * useInterval(() => setCount(c => c + 1), 1000)
 */
export function useInterval(callback: () => void, delay: number): void {
  const savedCallback = useRef(callback)
  savedCallback.current = callback

  useEffect(() => {
    const tick = (): void => savedCallback.current()
    const id = setInterval(tick, delay)
    return () => clearInterval(id)
  }, [delay])
}
