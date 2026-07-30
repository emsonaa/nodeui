import { h } from './h.js'
import type { Children, Context, VNode } from './types.js'

const contextRegistry = new Map<symbol, unknown>()

/**
 * Create a new context. The Provider component wraps children and makes
 * the value available to any descendant that calls useContext(ctx).
 */
export function createContext<T>(defaultValue: T): Context<T> {
  const id = Symbol('NodeUI.Context')

  const Provider = ({
    value,
    children,
  }: {
    value: T
    children?: Children
  }): VNode => {
    // The renderer intercepts 'context.provider' nodes and pushes/pops the value.
    return h('context.provider', { contextId: id, value }, children as VNode)
  }

  const ctx: Context<T> = {
    _id: id,
    _defaultValue: defaultValue,
    Provider,
  }

  return ctx
}

// ─── Internal context stack (used by the reconciler) ──────────────────────────

const contextStack: Map<symbol, unknown>[] = []

export function pushContextValue(id: symbol, value: unknown): void {
  const top = new Map(contextStack[contextStack.length - 1] ?? [])
  top.set(id, value)
  contextStack.push(top)
}

export function popContextValue(): void {
  contextStack.pop()
}

export function readContextValue<T>(ctx: Context<T>): T {
  const top = contextStack[contextStack.length - 1]
  if (top?.has(ctx._id)) {
    return top.get(ctx._id) as T
  }
  // Also check the global registry (for values set by ThemeProvider at root)
  if (contextRegistry.has(ctx._id)) {
    return contextRegistry.get(ctx._id) as T
  }
  return ctx._defaultValue
}

export function setGlobalContextValue<T>(ctx: Context<T>, value: T): void {
  contextRegistry.set(ctx._id, value)
}
