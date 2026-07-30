import { useState, useEffect } from '@nodeui/core'

type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'

interface AsyncState<T> {
  status: AsyncStatus
  data: T | undefined
  error: Error | undefined
}

/**
 * Runs an async function and tracks its loading/success/error state.
 *
 * @example
 * const { status, data, error } = useAsync(() => fetchServers(), [refreshKey])
 * if (status === 'loading') return h(Spinner, { label: 'Loading...' })
 */
export function useAsync<T>(
  asyncFn: () => Promise<T>,
  deps: unknown[] = [],
): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({
    status: 'idle',
    data: undefined,
    error: undefined,
  })

  useEffect(() => {
    let cancelled = false

    setState({ status: 'loading', data: undefined, error: undefined })

    asyncFn()
      .then(data => {
        if (!cancelled) setState({ status: 'success', data, error: undefined })
      })
      .catch(err => {
        if (!cancelled) {
          setState({
            status: 'error',
            data: undefined,
            error: err instanceof Error ? err : new Error(String(err)),
          })
        }
      })

    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return state
}
