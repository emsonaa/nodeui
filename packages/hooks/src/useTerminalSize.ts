import { useState, useEffect } from '@nodeui/core'

interface TerminalSize {
  columns: number
  rows: number
}

/**
 * Returns the current terminal size and re-renders when it changes.
 *
 * @example
 * const { columns, rows } = useTerminalSize()
 * h(Text, {}, `Terminal: ${columns}×${rows}`)
 */
export function useTerminalSize(): TerminalSize {
  const [size, setSize] = useState<TerminalSize>({
    columns: process.stdout.columns ?? 80,
    rows: process.stdout.rows ?? 24,
  })

  useEffect(() => {
    function onResize(): void {
      setSize({
        columns: process.stdout.columns ?? 80,
        rows: process.stdout.rows ?? 24,
      })
    }

    process.stdout.on('resize', onResize)
    return () => process.stdout.off('resize', onResize)
  }, [])

  return size
}
