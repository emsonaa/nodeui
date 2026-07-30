import type { Fiber, BoxProps, TextProps, Color } from '@nodeui/core'
import type { ScreenBuffer, BorderStyle } from './buffer.js'

/**
 * Walk the fiber tree and paint each host fiber into the screen buffer.
 * Function components are transparent — only 'box' and 'text' have visual output.
 */
export function paintFibers(root: Fiber, buffer: ScreenBuffer): void {
  walkAndPaint(root, buffer)
}

function walkAndPaint(fiber: Fiber, buffer: ScreenBuffer): void {
  if (fiber.effectTag === 'unmount') return

  if (typeof fiber.type === 'string') {
    switch (fiber.type) {
      case 'box':
        paintBox(fiber, buffer)
        break
      case 'text':
        paintText(fiber, buffer)
        break
      // 'fragment', 'context.provider' — passthrough, only recurse
    }
  }

  let child = fiber.child
  while (child) {
    walkAndPaint(child, buffer)
    child = child.sibling
  }
}

// ─── Box painter ──────────────────────────────────────────────────────────────

function paintBox(fiber: Fiber, buffer: ScreenBuffer): void {
  const layout = fiber.layout
  if (!layout || layout.width <= 0 || layout.height <= 0) return

  const props = fiber.props as BoxProps
  const { x, y, width, height } = layout

  // Fill background
  if (props.backgroundColor) {
    buffer.fill(x, y, width, height, { bg: props.backgroundColor })
  }

  // Draw border
  if (props.borderStyle && props.borderStyle !== 'none') {
    buffer.drawBorder(x, y, width, height, props.borderStyle as BorderStyle, props.borderColor ?? null)
  }
}

// ─── Text painter ─────────────────────────────────────────────────────────────

function paintText(fiber: Fiber, buffer: ScreenBuffer): void {
  const layout = fiber.layout
  if (!layout || layout.width <= 0 || layout.height <= 0) return

  const props = fiber.props as TextProps
  const { x, y, width } = layout

  const rawText = childrenToString(props.children)
  const text = applyWrap(rawText, width, props.wrap ?? 'truncate-end')

  const style: Partial<Parameters<ScreenBuffer['writeText']>[3]> = {}
  if (props.color) style.fg = props.color as Color
  if (props.backgroundColor) style.bg = props.backgroundColor as Color
  if (props.bold) style.bold = true
  if (props.dim) style.dim = true
  if (props.italic) style.italic = true
  if (props.underline) style.underline = true
  if (props.strikethrough) style.strikethrough = true
  if (props.inverse) style.inverse = true

  const lines = text.split('\n')
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!
    buffer.writeText(x, y + i, line, style)
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function childrenToString(children: unknown): string {
  if (children === null || children === undefined) return ''
  if (typeof children === 'string' || typeof children === 'number') return String(children)
  if (Array.isArray(children)) return children.map(childrenToString).join('')
  return ''
}

function applyWrap(
  text: string,
  maxWidth: number,
  mode: 'truncate' | 'wrap' | 'truncate-middle' | 'truncate-end',
): string {
  if (text.length <= maxWidth) return text

  switch (mode) {
    case 'wrap': {
      const lines: string[] = []
      for (let i = 0; i < text.length; i += maxWidth) {
        lines.push(text.slice(i, i + maxWidth))
      }
      return lines.join('\n')
    }
    case 'truncate-middle': {
      if (maxWidth <= 3) return '...'
      const half = Math.floor((maxWidth - 3) / 2)
      return text.slice(0, half) + '...' + text.slice(text.length - (maxWidth - 3 - half))
    }
    case 'truncate':
    case 'truncate-end':
    default:
      return maxWidth > 3 ? text.slice(0, maxWidth - 1) + '…' : text.slice(0, maxWidth)
  }
}
