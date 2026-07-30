import type { MemoHook } from '../types.js'
import { getCurrentFiber } from './currentFiber.js'

function depsChanged(prev: unknown[], next: unknown[]): boolean {
  if (prev.length !== next.length) return true
  return prev.some((dep, i) => !Object.is(dep, next[i]))
}

/**
 * Returns a memoized value. Recomputes only when deps change.
 * Identical API to React's useMemo.
 */
export function useMemo<T>(factory: () => T, deps: unknown[]): T {
  const fiber = getCurrentFiber()
  const index = fiber.hookIndex++

  if (fiber.hooks[index] === undefined) {
    fiber.hooks[index] = {
      tag: 'memo',
      value: factory(),
      deps,
    } satisfies MemoHook<T>
    return (fiber.hooks[index] as MemoHook<T>).value
  }

  const hook = fiber.hooks[index] as MemoHook<T>
  if (depsChanged(hook.deps, deps)) {
    hook.value = factory()
    hook.deps = deps
  }
  return hook.value
}

/**
 * Returns a memoized callback. Identical API to React's useCallback.
 */
export function useCallback<T extends (...args: unknown[]) => unknown>(
  callback: T,
  deps: unknown[],
): T {
  return useMemo(() => callback, deps)
}
