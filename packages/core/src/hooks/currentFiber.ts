import type { Fiber } from '../types.js'

/**
 * The fiber currently being rendered.
 * Set by the reconciler before calling a component function.
 * Reset to null after the call completes.
 */
let _currentFiber: Fiber | null = null

export function getCurrentFiber(): Fiber {
  if (_currentFiber === null) {
    throw new Error(
      'Hook called outside of a component function. ' +
        'Hooks can only be used inside NodeUI function components.',
    )
  }
  return _currentFiber
}

export function setCurrentFiber(fiber: Fiber | null): void {
  _currentFiber = fiber
}
