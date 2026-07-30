import { scheduleUpdate } from '../scheduler.js'
import type { StateHook } from '../types.js'
import { getCurrentFiber } from './currentFiber.js'

type SetState<T> = (value: T | ((prev: T) => T)) => void

/**
 * Returns stateful value and a setter. Identical API to React's useState.
 * The setter triggers a batched re-render via the scheduler.
 */
export function useState<T>(initialValue: T | (() => T)): [T, SetState<T>] {
  const fiber = getCurrentFiber()
  const index = fiber.hookIndex++

  if (fiber.hooks[index] === undefined) {
    const resolved = typeof initialValue === 'function'
      ? (initialValue as () => T)()
      : initialValue

    fiber.hooks[index] = {
      tag: 'state',
      value: resolved,
      queue: [],
    } satisfies StateHook<T>
  }

  const hook = fiber.hooks[index] as StateHook<T>

  // Process any queued updates from previous renders
  if (hook.queue.length > 0) {
    for (const update of hook.queue) {
      hook.value = typeof update === 'function'
        ? (update as (prev: T) => T)(hook.value)
        : update
    }
    hook.queue = []
  }

  const setState: SetState<T> = value => {
    hook.queue.push(value)
    fiber.dirty = true
    const cb = fiber._rerenderCallback
    if (cb) scheduleUpdate(cb)
  }

  return [hook.value, setState]
}
