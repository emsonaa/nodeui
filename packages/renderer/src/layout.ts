import type { Fiber, Layout, LayoutProps } from '@nodeui/core'

/**
 * Yoga layout engine integration.
 *
 * We lazy-load yoga-layout to avoid blocking startup. The layout engine
 * is initialized once and reused across all render cycles.
 *
 * The public API of this module is intentionally minimal: callers pass
 * a fiber tree and terminal dimensions, and get back the same tree with
 * `layout` fields populated on every fiber.
 */

type YogaNode = {
  setWidth(v: number): void
  setWidthPercent(v: number): void
  setWidthAuto(): void
  setHeight(v: number): void
  setHeightPercent(v: number): void
  setHeightAuto(): void
  setMinWidth(v: number): void
  setMaxWidth(v: number): void
  setMinHeight(v: number): void
  setMaxHeight(v: number): void
  setFlex(v: number): void
  setFlexGrow(v: number): void
  setFlexShrink(v: number): void
  setFlexBasisAuto(): void
  setFlexBasis(v: number): void
  setFlexDirection(v: number): void
  setFlexWrap(v: number): void
  setAlignItems(v: number): void
  setAlignSelf(v: number): void
  setJustifyContent(v: number): void
  setPadding(edge: number, v: number): void
  setMargin(edge: number, v: number): void
  setPositionType(v: number): void
  setPosition(edge: number, v: number): void
  setOverflow(v: number): void
  setGap(gutter: number, v: number): void
  getComputedLayout(): { left: number; top: number; width: number; height: number }
  insertChild(child: YogaNode, index: number): void
  removeChild(child: YogaNode): void
  free(): void
  freeRecursive(): void
  calculateLayout(w: number, h: number, direction: number): void
  getChildCount(): number
}

type YogaModule = {
  Node: { create(): YogaNode }
  FLEX_DIRECTION_ROW: number
  FLEX_DIRECTION_COLUMN: number
  FLEX_DIRECTION_ROW_REVERSE: number
  FLEX_DIRECTION_COLUMN_REVERSE: number
  WRAP_NO_WRAP: number
  WRAP_WRAP: number
  WRAP_WRAP_REVERSE: number
  ALIGN_FLEX_START: number
  ALIGN_FLEX_END: number
  ALIGN_CENTER: number
  ALIGN_STRETCH: number
  ALIGN_BASELINE: number
  ALIGN_AUTO: number
  JUSTIFY_FLEX_START: number
  JUSTIFY_FLEX_END: number
  JUSTIFY_CENTER: number
  JUSTIFY_SPACE_BETWEEN: number
  JUSTIFY_SPACE_AROUND: number
  JUSTIFY_SPACE_EVENLY: number
  POSITION_TYPE_RELATIVE: number
  POSITION_TYPE_ABSOLUTE: number
  OVERFLOW_VISIBLE: number
  OVERFLOW_HIDDEN: number
  OVERFLOW_SCROLL: number
  DIRECTION_LTR: number
  EDGE_TOP: number
  EDGE_BOTTOM: number
  EDGE_LEFT: number
  EDGE_RIGHT: number
  EDGE_ALL: number
  GUTTER_ALL: number
  GUTTER_COLUMN: number
  GUTTER_ROW: number
}

let Yoga: YogaModule | null = null

async function getYoga(): Promise<YogaModule> {
  if (Yoga) return Yoga
  // Dynamic import — yoga-layout ships as ESM with WASM
  const mod = await import('yoga-layout') as { default: YogaModule }
  Yoga = mod.default
  return Yoga
}

// ─── Props → Yoga node mapping ────────────────────────────────────────────────

function applyLayoutProps(node: YogaNode, Y: YogaModule, props: LayoutProps): void {
  // Width
  if (props.width === 'auto' || props.width === undefined) {
    node.setWidthAuto()
  } else if (typeof props.width === 'string' && props.width.endsWith('%')) {
    node.setWidthPercent(parseFloat(props.width))
  } else if (typeof props.width === 'number') {
    node.setWidth(props.width)
  }

  // Height
  if (props.height === 'auto' || props.height === undefined) {
    node.setHeightAuto()
  } else if (typeof props.height === 'string' && props.height.endsWith('%')) {
    node.setHeightPercent(parseFloat(props.height))
  } else if (typeof props.height === 'number') {
    node.setHeight(props.height)
  }

  if (props.minWidth !== undefined) node.setMinWidth(props.minWidth)
  if (props.maxWidth !== undefined) node.setMaxWidth(props.maxWidth)
  if (props.minHeight !== undefined) node.setMinHeight(props.minHeight)
  if (props.maxHeight !== undefined) node.setMaxHeight(props.maxHeight)

  // Flex
  if (props.flex !== undefined) node.setFlex(props.flex)
  if (props.flexGrow !== undefined) node.setFlexGrow(props.flexGrow)
  if (props.flexShrink !== undefined) node.setFlexShrink(props.flexShrink)
  if (props.flexBasis === 'auto') node.setFlexBasisAuto()
  else if (props.flexBasis !== undefined) node.setFlexBasis(props.flexBasis)

  const FD: Record<string, number> = {
    row: Y.FLEX_DIRECTION_ROW,
    column: Y.FLEX_DIRECTION_COLUMN,
    'row-reverse': Y.FLEX_DIRECTION_ROW_REVERSE,
    'column-reverse': Y.FLEX_DIRECTION_COLUMN_REVERSE,
  }
  if (props.flexDirection) node.setFlexDirection(FD[props.flexDirection] ?? Y.FLEX_DIRECTION_ROW)

  const FW: Record<string, number> = {
    nowrap: Y.WRAP_NO_WRAP,
    wrap: Y.WRAP_WRAP,
    'wrap-reverse': Y.WRAP_WRAP_REVERSE,
  }
  if (props.flexWrap) node.setFlexWrap(FW[props.flexWrap] ?? Y.WRAP_NO_WRAP)

  const AI: Record<string, number> = {
    'flex-start': Y.ALIGN_FLEX_START,
    'flex-end': Y.ALIGN_FLEX_END,
    center: Y.ALIGN_CENTER,
    stretch: Y.ALIGN_STRETCH,
    baseline: Y.ALIGN_BASELINE,
  }
  if (props.alignItems) node.setAlignItems(AI[props.alignItems] ?? Y.ALIGN_FLEX_START)

  const AS: Record<string, number> = {
    auto: Y.ALIGN_AUTO,
    'flex-start': Y.ALIGN_FLEX_START,
    'flex-end': Y.ALIGN_FLEX_END,
    center: Y.ALIGN_CENTER,
    stretch: Y.ALIGN_STRETCH,
  }
  if (props.alignSelf) node.setAlignSelf(AS[props.alignSelf] ?? Y.ALIGN_AUTO)

  const JC: Record<string, number> = {
    'flex-start': Y.JUSTIFY_FLEX_START,
    'flex-end': Y.JUSTIFY_FLEX_END,
    center: Y.JUSTIFY_CENTER,
    'space-between': Y.JUSTIFY_SPACE_BETWEEN,
    'space-around': Y.JUSTIFY_SPACE_AROUND,
    'space-evenly': Y.JUSTIFY_SPACE_EVENLY,
  }
  if (props.justifyContent) node.setJustifyContent(JC[props.justifyContent] ?? Y.JUSTIFY_FLEX_START)

  // Padding
  const pt = props.paddingTop ?? props.paddingY ?? props.padding ?? 0
  const pb = props.paddingBottom ?? props.paddingY ?? props.padding ?? 0
  const pl = props.paddingLeft ?? props.paddingX ?? props.padding ?? 0
  const pr = props.paddingRight ?? props.paddingX ?? props.padding ?? 0
  node.setPadding(Y.EDGE_TOP, pt)
  node.setPadding(Y.EDGE_BOTTOM, pb)
  node.setPadding(Y.EDGE_LEFT, pl)
  node.setPadding(Y.EDGE_RIGHT, pr)

  // Margin
  const mt = props.marginTop ?? props.marginY ?? props.margin ?? 0
  const mb = props.marginBottom ?? props.marginY ?? props.margin ?? 0
  const ml = props.marginLeft ?? props.marginX ?? props.margin ?? 0
  const mr = props.marginRight ?? props.marginX ?? props.margin ?? 0
  node.setMargin(Y.EDGE_TOP, mt)
  node.setMargin(Y.EDGE_BOTTOM, mb)
  node.setMargin(Y.EDGE_LEFT, ml)
  node.setMargin(Y.EDGE_RIGHT, mr)

  // Position
  const PT: Record<string, number> = {
    relative: Y.POSITION_TYPE_RELATIVE,
    absolute: Y.POSITION_TYPE_ABSOLUTE,
  }
  if (props.position) node.setPositionType(PT[props.position] ?? Y.POSITION_TYPE_RELATIVE)
  if (props.top !== undefined) node.setPosition(Y.EDGE_TOP, props.top)
  if (props.bottom !== undefined) node.setPosition(Y.EDGE_BOTTOM, props.bottom)
  if (props.left !== undefined) node.setPosition(Y.EDGE_LEFT, props.left)
  if (props.right !== undefined) node.setPosition(Y.EDGE_RIGHT, props.right)

  // Gap
  if (props.gap !== undefined) node.setGap(Y.GUTTER_ALL, props.gap)
  if (props.rowGap !== undefined) node.setGap(Y.GUTTER_ROW, props.rowGap)
  if (props.columnGap !== undefined) node.setGap(Y.GUTTER_COLUMN, props.columnGap)
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Compute layout for the entire fiber tree.
 * Populates `fiber.layout` on every fiber that maps to a Yoga node.
 */
export async function computeLayout(
  root: Fiber,
  terminalWidth: number,
  terminalHeight: number,
): Promise<void> {
  const Y = await getYoga()

  // Build a map of fiber → yoga node
  const nodeMap = new Map<Fiber, YogaNode>()

  function buildTree(fiber: Fiber, parentNode: YogaNode | null, childIndex: number): void {
    // Only 'box' and 'text' host components get yoga nodes
    if (typeof fiber.type === 'string' && fiber.type !== 'fragment' && fiber.type !== 'context.provider') {
      const node = Y.Node.create()
      nodeMap.set(fiber, node)
      applyLayoutProps(node, Y, fiber.props as LayoutProps)

      // text nodes take up exactly as much space as their content
      if (fiber.type === 'text') {
        const text = String((fiber.props['children'] as string | number) ?? '')
        node.setWidth(text.length)
        node.setHeight(1)
      }

      if (parentNode) {
        parentNode.insertChild(node, childIndex)
      }

      let child = fiber.child
      let ci = 0
      while (child) {
        buildTree(child, node, ci++)
        child = child.sibling
      }
    } else {
      // Passthrough — function components and fragments don't get their own node
      let child = fiber.child
      while (child) {
        buildTree(child, parentNode, childIndex)
        child = child.sibling
      }
    }
  }

  // Create root node
  const rootNode = Y.Node.create()
  rootNode.setWidth(terminalWidth)
  rootNode.setHeight(terminalHeight)
  nodeMap.set(root, rootNode)

  let child = root.child
  let ci = 0
  while (child) {
    buildTree(child, rootNode, ci++)
    child = child.sibling
  }

  // Run layout calculation
  rootNode.calculateLayout(terminalWidth, terminalHeight, Y.DIRECTION_LTR)

  // Populate layout on fibers
  function readLayout(fiber: Fiber, parentOffset: Layout): void {
    const node = nodeMap.get(fiber)
    if (node) {
      const computed = node.getComputedLayout()
      fiber.layout = {
        x: parentOffset.x + computed.left,
        y: parentOffset.y + computed.top,
        width: computed.width,
        height: computed.height,
      }
      fiber.yogaNode = node

      const offset = fiber.layout
      let child = fiber.child
      while (child) {
        readLayout(child, offset)
        child = child.sibling
      }
    } else {
      // No yoga node — inherit parent offset and propagate to children
      let child = fiber.child
      while (child) {
        readLayout(child, parentOffset)
        child = child.sibling
      }
    }
  }

  readLayout(root, { x: 0, y: 0, width: terminalWidth, height: terminalHeight })
}
