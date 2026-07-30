import { createFiberFromVNode, linkChildren } from './fiber.js'
import { setCurrentFiber } from './hooks/currentFiber.js'
import { pushContextValue, popContextValue } from './context.js'
import type {
  AnyProps,
  Child,
  Children,
  ComponentFn,
  EffectHook,
  Fiber,
  VNode,
} from './types.js'

// ─── Child normalization ──────────────────────────────────────────────────────

function flattenChildren(children: Children): VNode[] {
  const raw: Child[] = Array.isArray(children) ? children : [children]
  const result: VNode[] = []

  for (const child of raw) {
    if (child === null || child === undefined || child === false || child === true) continue
    if (typeof child === 'string' || typeof child === 'number') {
      result.push({ type: 'text', key: null, props: { children: String(child) } })
      continue
    }
    if (typeof child === 'object' && 'type' in child) {
      result.push(child as VNode)
    }
  }

  return result
}

// ─── Reconcile children ───────────────────────────────────────────────────────

function reconcileChildren(parentFiber: Fiber, childVNodes: VNode[]): void {
  // Build a map of old fibers by key (or index) for O(1) lookup
  const oldFibers = new Map<string | number, Fiber>()
  let oldChild = parentFiber.alternate?.child ?? null
  let idx = 0
  while (oldChild !== null) {
    const mapKey = oldChild.key ?? idx
    oldFibers.set(mapKey, oldChild)
    oldChild = oldChild.sibling
    idx++
  }

  const newChildFibers: Fiber[] = []

  for (let i = 0; i < childVNodes.length; i++) {
    const vnode = childVNodes[i]!
    const mapKey = vnode.key ?? i
    const oldFiber = oldFibers.get(mapKey)

    if (oldFiber && oldFiber.type === vnode.type) {
      // Reuse existing fiber — update
      const fiber = createFiberFromVNode(vnode)
      fiber.alternate = oldFiber
      fiber.effectTag = 'update'
      fiber.hooks = oldFiber.hooks
      fiber.yogaNode = oldFiber.yogaNode
      newChildFibers.push(fiber)
      oldFibers.delete(mapKey)
    } else {
      // New fiber — mount
      const fiber = createFiberFromVNode(vnode)
      fiber.effectTag = 'mount'
      newChildFibers.push(fiber)
      if (oldFiber) oldFibers.delete(mapKey)
    }
  }

  // Remaining old fibers need to be unmounted
  for (const unmounted of oldFibers.values()) {
    unmounted.effectTag = 'unmount'
  }

  linkChildren(parentFiber, newChildFibers)
}

// ─── Perform unit of work ─────────────────────────────────────────────────────

function performUnitOfWork(fiber: Fiber): Fiber | null {
  if (typeof fiber.type === 'function') {
    processFunctionComponent(fiber)
  } else if (fiber.type === 'context.provider') {
    processContextProvider(fiber)
  } else {
    processHostComponent(fiber)
  }

  // Determine next work unit: child → sibling → parent's sibling
  if (fiber.child) return fiber.child

  let next: Fiber | null = fiber
  while (next !== null) {
    if (next.sibling) return next.sibling
    next = next.parent
  }
  return null
}

function processFunctionComponent(fiber: Fiber): void {
  const fn = fiber.type as ComponentFn<AnyProps>

  fiber.hookIndex = 0
  setCurrentFiber(fiber)

  let result: VNode | null = null
  try {
    result = fn(fiber.props)
  } finally {
    setCurrentFiber(null)
  }

  const childVNodes = result
    ? flattenChildren((result.props['children'] as Children) ?? result)
    : []

  // If the component returned a single non-box VNode, treat it as the child
  if (result && result.type !== 'fragment') {
    reconcileChildren(fiber, [result])
  } else {
    const children = result?.props['children']
    reconcileChildren(fiber, children ? flattenChildren(children as Children) : [])
  }
}

function processContextProvider(fiber: Fiber): void {
  const { contextId, value, children } = fiber.props as {
    contextId: symbol
    value: unknown
    children?: Children
  }
  pushContextValue(contextId, value)
  reconcileChildren(fiber, children ? flattenChildren(children as Children) : [])
}

function processHostComponent(fiber: Fiber): void {
  const children = fiber.props['children']
  reconcileChildren(
    fiber,
    children ? flattenChildren(children as Children) : [],
  )
}

// ─── Commit phase ─────────────────────────────────────────────────────────────

function runEffects(fiber: Fiber): void {
  for (const hook of fiber.hooks) {
    if (hook.tag === 'effect' || hook.tag === 'layoutEffect') {
      const effectHook = hook as EffectHook
      if (effectHook.needsRun) {
        effectHook.cleanup?.()
        effectHook.cleanup = effectHook.effect()
        effectHook.needsRun = false
      }
    }
  }
}

function cleanupEffects(fiber: Fiber): void {
  for (const hook of fiber.hooks) {
    if (hook.tag === 'effect' || hook.tag === 'layoutEffect') {
      const effectHook = hook as EffectHook
      effectHook.cleanup?.()
    }
  }
  // Cleanup context providers
  if (fiber.type === 'context.provider') {
    popContextValue()
  }
}

// ─── Public reconciler API ────────────────────────────────────────────────────

export type CommitCallback = (root: Fiber) => void

/**
 * Reconcile a VNode tree starting at rootVNode. Calls onCommit when complete.
 * The onCommit callback receives the committed fiber root and is responsible
 * for running the layout + paint + diff phases.
 */
export function reconcile(
  rootVNode: VNode,
  previousRoot: Fiber | null,
  onCommit: CommitCallback,
): Fiber {
  const rootFiber = createFiberFromVNode(rootVNode)
  rootFiber.alternate = previousRoot
  rootFiber.effectTag = previousRoot ? 'update' : 'mount'

  // Work loop — synchronous for now (concurrent mode is a future milestone)
  let workInProgress: Fiber | null = rootFiber
  while (workInProgress !== null) {
    workInProgress = performUnitOfWork(workInProgress)
  }

  onCommit(rootFiber)
  return rootFiber
}

/**
 * Run all pending effects after a commit. Called by the renderer
 * after layout and paint are complete.
 */
export function flushEffects(root: Fiber): void {
  let fiber: Fiber | null = root
  while (fiber !== null) {
    if (fiber.effectTag !== 'unmount') {
      runEffects(fiber)
    } else {
      cleanupEffects(fiber)
    }

    if (fiber.child) { fiber = fiber.child; continue }
    while (fiber !== null) {
      if (fiber.sibling) { fiber = fiber.sibling; break }
      fiber = fiber.parent
    }
  }
}
