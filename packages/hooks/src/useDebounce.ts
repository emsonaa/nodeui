import { useState, useEffect } from '@nodeui/core'

/**
 * Debounces a value — returns the value only after it stops changing for `delay` ms.
 *
 * @example
 * const debouncedSearch = useDebounce(searchQuery, 300)
 * useEffect(() => fetchResults(debouncedSearch), [debouncedSearch])
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
