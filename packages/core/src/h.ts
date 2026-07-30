import type { AnyProps, Child, Children, ComponentFn, VNode } from './types.js'

export const Fragment = Symbol('NodeUI.Fragment')

function normalizeChildren(raw: unknown[]): Children {
  const flat: Child[] = []
  for (const child of raw) {
    if (Array.isArray(child)) {
      flat.push(...(child as Child[]))
    } else {
      flat.push(child as Child)
    }
  }
  return flat.length === 1 ? flat[0] : flat
}

/**
 * Creates a VNode. Equivalent to React.createElement.
 * Used directly or via the JSX transform.
 */
export function h(
  type: string | ComponentFn<AnyProps> | typeof Fragment,
  props: AnyProps | null,
  ...children: unknown[]
): VNode {
  const { key = null, ...rest } = (props ?? {}) as AnyProps & { key?: string | number | null }

  const normalized =
    children.length === 0
      ? undefined
      : children.length === 1
        ? children[0]
        : normalizeChildren(children)

  if (type === Fragment) {
    return {
      type: 'fragment',
      key: key as string | number | null,
      props: { children: normalized, ...rest },
    }
  }

  return {
    type: type as string | ComponentFn<AnyProps>,
    key: key as string | number | null,
    props:
      normalized !== undefined
        ? { children: normalized, ...rest }
        : rest,
  }
}
