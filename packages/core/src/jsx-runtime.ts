import { h, Fragment } from './h.js'
import type { AnyProps, Children, ComponentFn, VNode } from './types.js'

export { Fragment }

type JSXProps = AnyProps & { children?: Children; key?: string | number | null }

export function jsx(
  type: string | ComponentFn<AnyProps>,
  props: JSXProps,
  key?: string | number | null,
): VNode {
  const { children, ...rest } = props
  return h(
    type,
    { ...rest, key: key ?? null },
    ...(children === undefined ? [] : Array.isArray(children) ? children : [children]),
  )
}

export const jsxs = jsx
export const jsxDEV = jsx
