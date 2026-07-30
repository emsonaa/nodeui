import type { AnyProps, ComponentFn, EffectTag, Fiber, VNode } from './types.js'

export function createFiber(
  type: string | ComponentFn<AnyProps>,
  props: AnyProps,
  key: string | number | null = null,
): Fiber {
  return {
    type,
    key,
    props,
    parent: null,
    child: null,
    sibling: null,
    alternate: null,
    effectTag: null,
    hooks: [],
    hookIndex: 0,
    layout: null,
    yogaNode: null,
    dirty: false,
    _rerenderCallback: null,
  } as Fiber
}

export function createFiberFromVNode(vnode: VNode): Fiber {
  return createFiber(vnode.type, vnode.props, vnode.key)
}

/** Walk the fiber tree depth-first, calling visitor for each fiber. */
export function walkFibers(root: Fiber, visitor: (fiber: Fiber) => void): void {
  let fiber: Fiber | null = root
  while (fiber !== null) {
    visitor(fiber)
    if (fiber.child) {
      fiber = fiber.child
      continue
    }
    while (fiber !== null) {
      if (fiber.sibling) {
        fiber = fiber.sibling
        break
      }
      fiber = fiber.parent
    }
  }
}

/** Collect all fibers with a given effect tag. */
export function collectEffects(root: Fiber, tag: EffectTag): Fiber[] {
  const effects: Fiber[] = []
  walkFibers(root, fiber => {
    if (fiber.effectTag === tag) effects.push(fiber)
  })
  return effects
}

/** Link a list of child fibers (from VNodes) under a parent fiber. */
export function linkChildren(parent: Fiber, children: Fiber[]): void {
  parent.child = children[0] ?? null
  for (let i = 0; i < children.length; i++) {
    const fiber = children[i]!
    fiber.parent = parent
    fiber.sibling = children[i + 1] ?? null
  }
}
