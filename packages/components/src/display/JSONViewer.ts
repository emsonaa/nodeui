import { h, useTheme } from '@nodeui/core'
import type { VNode } from '@nodeui/core'

interface JSONViewerProps {
  /** The value to display. Can be any JSON-serializable value. */
  data: unknown
  /** Indent size in spaces. Default: 2. */
  indent?: number
  /** Max depth to expand before collapsing. Default: Infinity (show all). */
  maxDepth?: number
  /** Width constraint. */
  width?: number
}

/**
 * Syntax-highlighted JSON viewer with theme colors.
 *
 * @example
 * h(JSONViewer, { data: { name: 'Alice', active: true, score: 42 } })
 */
export function JSONViewer({ data, indent = 2, maxDepth = Infinity, width }: JSONViewerProps): VNode {
  const theme = useTheme()

  const lines = renderJson(data, 0, indent, maxDepth)

  return h('box', { flexDirection: 'column', width },
    ...lines.map((line, i) =>
      h('box', { key: String(i), flexDirection: 'row' },
        ...line.segments.map((seg, si) =>
          h('text', { key: String(si), color: seg.color }, seg.text),
        ),
      ),
    ),
  )

  // ── helpers ──────────────────────────────────────────────────────────────

  type Segment = { text: string; color: string | null }
  type Line = { segments: Segment[] }

  function seg(text: string, color: string | null = null): Segment {
    return { text, color }
  }

  function indentStr(depth: number): string {
    return ' '.repeat(depth * indent)
  }

  function renderJson(value: unknown, depth: number, ind: number, maxD: number): Line[] {
    if (depth > maxD) {
      return [{ segments: [seg(indentStr(depth) + '…', theme.colors.textMuted)] }]
    }

    if (value === null) {
      return [{ segments: [seg(indentStr(depth) + 'null', theme.colors.danger)] }]
    }
    if (typeof value === 'boolean') {
      return [{ segments: [seg(indentStr(depth) + String(value), theme.colors.warning)] }]
    }
    if (typeof value === 'number') {
      return [{ segments: [seg(indentStr(depth) + String(value), theme.colors.info)] }]
    }
    if (typeof value === 'string') {
      return [{ segments: [seg(indentStr(depth) + `"${value}"`, theme.colors.success)] }]
    }
    if (Array.isArray(value)) {
      if (value.length === 0) {
        return [{ segments: [seg(indentStr(depth) + '[]', theme.colors.textMuted)] }]
      }
      const out: Line[] = [{ segments: [seg(indentStr(depth) + '[', theme.colors.text)] }]
      value.forEach((item, idx) => {
        const childLines = renderJson(item, depth + 1, ind, maxD)
        const last = idx === value.length - 1
        if (childLines.length > 0) {
          const lastLine = childLines[childLines.length - 1]!
          lastLine.segments.push(seg(last ? '' : ',', theme.colors.textMuted))
        }
        out.push(...childLines)
      })
      out.push({ segments: [seg(indentStr(depth) + ']', theme.colors.text)] })
      return out
    }
    if (typeof value === 'object') {
      const entries = Object.entries(value as Record<string, unknown>)
      if (entries.length === 0) {
        return [{ segments: [seg(indentStr(depth) + '{}', theme.colors.textMuted)] }]
      }
      const out: Line[] = [{ segments: [seg(indentStr(depth) + '{', theme.colors.text)] }]
      entries.forEach(([k, v], idx) => {
        const childLines = renderJson(v, depth + 1, ind, maxD)
        if (childLines.length > 0) {
          childLines[0]!.segments = [
            seg(indentStr(depth + 1) + `"${k}"`, theme.colors.primary),
            seg(': ', theme.colors.text),
            ...childLines[0]!.segments.map(s => ({ ...s, text: s.text.trimStart() })),
          ]
          const last = idx === entries.length - 1
          const lastLine = childLines[childLines.length - 1]!
          lastLine.segments.push(seg(last ? '' : ',', theme.colors.textMuted))
        }
        out.push(...childLines)
      })
      out.push({ segments: [seg(indentStr(depth) + '}', theme.colors.text)] })
      return out
    }
    return [{ segments: [seg(indentStr(depth) + String(value), theme.colors.textMuted)] }]
  }
}

JSONViewer.displayName = 'JSONViewer'
