import type { RefHook } from '../types.js'
import { getCurrentFiber } from './currentFiber.js'

export interface Ref<T> {
  current: T
}

/**
 * Returns a mutable ref object. Identical API to React's useRef.
 * The ref persists for the full lifetime of the component.
 */
export function useRef<T>(initialValue: T): Ref<T>
export function useRef<T>(initialValue: T | null): Ref<T | null>
export function useRef<T = undefined>(): Ref<T | undefined>
export function useRef<T>(initialValue?: T): Ref<T | undefined> {
  const fiber = getCurrentFiber()
  const index = fiber.hookIndex++

  if (fiber.hooks[index] === undefined) {
    fiber.hooks[index] = {
      tag: 'ref',
      ref: { current: initialValue },
    } satisfies RefHook<T | undefined>
  }

  return (fiber.hooks[index] as RefHook<T | undefined>).ref
}
