// ─── VNode ────────────────────────────────────────────────────────────────────

export type AnyProps = Record<string, unknown>

export interface VNode {
  type: string | ComponentFn<AnyProps>
  key: string | number | null
  props: AnyProps
}

export type Child = VNode | string | number | boolean | null | undefined
export type Children = Child | Child[]

// ─── Component ────────────────────────────────────────────────────────────────

export type ComponentFn<P extends AnyProps = AnyProps> = (
  props: P & { children?: Children; key?: string | number },
) => VNode | null

// Allows components to carry a display name for debugging
export interface ComponentFnWithMeta<P extends AnyProps = AnyProps> extends ComponentFn<P> {
  displayName?: string
}

// ─── Fiber ────────────────────────────────────────────────────────────────────

export type EffectTag = 'mount' | 'update' | 'unmount' | null

export interface Fiber {
  type: string | ComponentFn<AnyProps>
  key: string | number | null
  props: AnyProps

  // Tree links — these form the fiber tree
  parent: Fiber | null
  child: Fiber | null
  sibling: Fiber | null

  // Points to the fiber from the previous render pass
  alternate: Fiber | null
  effectTag: EffectTag

  // Hook storage for function components
  hooks: Hook[]
  hookIndex: number

  // Layout computed by the layout engine
  layout: Layout | null

  // Opaque reference to the Yoga node (set by renderer)
  yogaNode: unknown

  // Whether this fiber's subtree needs re-processing
  dirty: boolean

  // Injected by the renderer — triggers a full re-render on state change
  _rerenderCallback: (() => void) | null
}

// ─── Layout ───────────────────────────────────────────────────────────────────

export interface Layout {
  x: number
  y: number
  width: number
  height: number
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

export type HookTag = 'state' | 'effect' | 'layoutEffect' | 'ref' | 'memo' | 'callback'

export interface Hook {
  tag: HookTag
}

export interface StateHook<T = unknown> extends Hook {
  tag: 'state'
  value: T
  queue: Array<T | ((prev: T) => T)>
}

export interface EffectHook extends Hook {
  tag: 'effect' | 'layoutEffect'
  effect: () => void | (() => void)
  deps: unknown[] | undefined
  cleanup: (() => void) | void
  needsRun: boolean
}

export interface RefHook<T = unknown> extends Hook {
  tag: 'ref'
  ref: { current: T }
}

export interface MemoHook<T = unknown> extends Hook {
  tag: 'memo'
  value: T
  deps: unknown[]
}

// ─── Cell / Color ─────────────────────────────────────────────────────────────

export interface RGBColor {
  r: number
  g: number
  b: number
}

/** A terminal color — hex string, RGB object, 256-color index, or null (default). */
export type Color = string | RGBColor | number | null

export interface Cell {
  char: string
  fg: Color
  bg: Color
  bold: boolean
  dim: boolean
  italic: boolean
  underline: boolean
  blink: boolean
  inverse: boolean
  strikethrough: boolean
}

// ─── Key Events ───────────────────────────────────────────────────────────────

export interface Key {
  name: string
  ctrl: boolean
  meta: boolean
  shift: boolean
  sequence: string
}

export type InputHandler = (input: string, key: Key) => void

// ─── Context ──────────────────────────────────────────────────────────────────

export interface Context<T> {
  readonly _id: symbol
  readonly _defaultValue: T
  readonly Provider: ComponentFn<{ value: T; children?: Children }>
}

// ─── Layout Props (passed to host 'box' elements) ─────────────────────────────

export type FlexDirection = 'row' | 'column' | 'row-reverse' | 'column-reverse'
export type FlexWrap = 'nowrap' | 'wrap' | 'wrap-reverse'
export type AlignItems = 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'
export type AlignSelf = 'auto' | 'flex-start' | 'flex-end' | 'center' | 'stretch'
export type JustifyContent =
  | 'flex-start'
  | 'flex-end'
  | 'center'
  | 'space-between'
  | 'space-around'
  | 'space-evenly'
export type Position = 'relative' | 'absolute'
export type BorderStyle = 'single' | 'double' | 'rounded' | 'heavy' | 'none'

export interface LayoutProps {
  width?: number | `${number}%` | 'auto'
  height?: number | `${number}%` | 'auto'
  minWidth?: number
  maxWidth?: number
  minHeight?: number
  maxHeight?: number

  flex?: number
  flexGrow?: number
  flexShrink?: number
  flexBasis?: number | 'auto'
  flexDirection?: FlexDirection
  flexWrap?: FlexWrap
  alignItems?: AlignItems
  alignSelf?: AlignSelf
  justifyContent?: JustifyContent

  gap?: number
  rowGap?: number
  columnGap?: number

  padding?: number
  paddingX?: number
  paddingY?: number
  paddingTop?: number
  paddingBottom?: number
  paddingLeft?: number
  paddingRight?: number

  margin?: number
  marginX?: number
  marginY?: number
  marginTop?: number
  marginBottom?: number
  marginLeft?: number
  marginRight?: number

  position?: Position
  top?: number
  bottom?: number
  left?: number
  right?: number

  overflow?: 'visible' | 'hidden' | 'scroll'
}

// ─── Box-specific visual props ────────────────────────────────────────────────

export interface BoxProps extends LayoutProps {
  borderStyle?: BorderStyle
  borderColor?: Color
  backgroundColor?: Color
  children?: Children
  key?: string | number
}

// ─── Text-specific visual props ───────────────────────────────────────────────

export interface TextProps {
  color?: Color
  backgroundColor?: Color
  bold?: boolean
  dim?: boolean
  italic?: boolean
  underline?: boolean
  strikethrough?: boolean
  inverse?: boolean
  wrap?: 'truncate' | 'wrap' | 'truncate-middle' | 'truncate-end'
  children?: Children
  key?: string | number
}
