import type { EffectHook } from '../types.js'
import { getCurrentFiber } from './currentFiber.js'

function depsChanged(prev: unknown[] | undefined, next: unknown[] | undefined): boolean {
  if (prev === undefined || next === undefined) return true
  if (prev.length !== next.length) return true
  return prev.some((dep, i) => !Object.is(dep, next[i]))
}

function registerEffect(
  tag: 'effect' | 'layoutEffect',
  effect: () => void | (() => void),
  deps: unknown[] | undefined,
): void {
  const fiber = getCurrentFiber()
  const index = fiber.hookIndex++

  if (fiber.hooks[index] === undefined) {
    fiber.hooks[index] = {
      tag,
      effect,
      deps,
      cleanup: undefined,
      needsRun: true,
    } satisfies EffectHook
    return
  }

  const hook = fiber.hooks[index] as EffectHook
  hook.tag = tag
  hook.effect = effect
  hook.needsRun = depsChanged(hook.deps, deps)
  hook.deps = deps
}

/**
 * Runs effect after render (async, via setImmediate). Identical API to React's useEffect.
 */
export function useEffect(
  effect: () => void | (() => void),
  deps?: unknown[],
): void {
  registerEffect('effect', effect, deps)
}

/**
 * Runs effect synchronously after layout is computed (before paint). Identical to useLayoutEffect.
 */
export function useLayoutEffect(
  effect: () => void | (() => void),
  deps?: unknown[],
): void {
  registerEffect('layoutEffect', effect, deps)
}
