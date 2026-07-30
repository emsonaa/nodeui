import { h } from '@nodeui/core'
import type { BoxProps, VNode, Children, FlexDirection } from '@nodeui/core'

interface StackProps extends Omit<BoxProps, 'flexDirection'> {
  /** Stack direction. Default: 'column' for VStack, 'row' for HStack. */
  direction?: FlexDirection
  /** Gap between children in terminal columns/rows. */
  gap?: number
  children?: Children
}

/**
 * VStack — vertical stack with column flex direction.
 */
export function VStack({ direction = 'column', gap, children, ...rest }: StackProps): VNode {
  return h('box', { flexDirection: direction, gap, ...rest }, children as VNode)
}
VStack.displayName = 'VStack'

/**
 * HStack — horizontal stack with row flex direction.
 */
export function HStack({ direction = 'row', gap, children, ...rest }: StackProps): VNode {
  return h('box', { flexDirection: direction, gap, ...rest }, children as VNode)
}
HStack.displayName = 'HStack'

/**
 * Stack — generic stack, defaults to column (same as VStack).
 */
export function Stack(props: StackProps): VNode {
  return VStack(props)
}
Stack.displayName = 'Stack'
