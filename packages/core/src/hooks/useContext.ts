import { readContextValue } from '../context.js'
import type { Context } from '../types.js'

/**
 * Returns the current context value for the given context.
 * Reads from the nearest Provider ancestor, or the default value.
 * Identical API to React's useContext.
 */
export function useContext<T>(ctx: Context<T>): T {
  return readContextValue(ctx)
}
