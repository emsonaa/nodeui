import { h, useTheme } from '@nodeui/core'
import type { VNode, Color } from '@nodeui/core'

export interface TableColumn<T extends Record<string, unknown> = Record<string, unknown>> {
  /** Data key to read from each row object. */
  key: keyof T & string
  /** Column header label. */
  header: string
  /** Fixed column width in chars. If omitted, auto-sized from content. */
  width?: number
  /** Alignment. Default: 'left'. */
  align?: 'left' | 'right' | 'center'
  /** Custom cell renderer. */
  render?: (value: T[keyof T], row: T, index: number) => string
  /** Header and cell text color. */
  color?: Color
}

interface TableProps<T extends Record<string, unknown> = Record<string, unknown>> {
  data: T[]
  columns: TableColumn<T>[]
  /** Show horizontal border between rows. Default: false. */
  rowDividers?: boolean
  /** Highlight the currently focused row index. */
  selectedIndex?: number
  /** Total width override. Defaults to sum of column widths + separators. */
  width?: number
}

/**
 * A data table with column headers, auto-sizing, and optional row selection.
 *
 * @example
 * h(Table, {
 *   data: servers,
 *   columns: [
 *     { key: 'name', header: 'Server', width: 20 },
 *     { key: 'status', header: 'Status', width: 10 },
 *     { key: 'uptime', header: 'Uptime', width: 12, align: 'right' },
 *   ]
 * })
 */
export function Table<T extends Record<string, unknown>>({
  data,
  columns,
  rowDividers = false,
  selectedIndex,
  width,
}: TableProps<T>): VNode {
  const theme = useTheme()

  // Auto-size columns from content
  const resolved = columns.map(col => {
    if (col.width) return col
    const maxContent = Math.max(
      col.header.length,
      ...data.map(row => String(row[col.key] ?? '').length),
    )
    return { ...col, width: maxContent }
  })

  function pad(text: string, w: number, align: 'left' | 'right' | 'center'): string {
    const t = text.slice(0, w)
    const padLen = w - t.length
    if (align === 'right') return ' '.repeat(padLen) + t
    if (align === 'center') {
      const left = Math.floor(padLen / 2)
      return ' '.repeat(left) + t + ' '.repeat(padLen - left)
    }
    return t + ' '.repeat(padLen)
  }

  function renderRow(row: T | null, isHeader: boolean, rowIndex: number): VNode {
    const isSelected = !isHeader && rowIndex === selectedIndex
    const bg = isSelected ? theme.colors.selection : undefined

    return h('box', { flexDirection: 'row', backgroundColor: bg },
      ...resolved.map((col, ci) => {
        const cellText = isHeader
          ? col.header
          : col.render
            ? col.render(row![col.key], row!, rowIndex)
            : String(row![col.key] ?? '')

        const aligned = pad(cellText, col.width!, col.align ?? 'left')
        const textColor = isHeader
          ? theme.colors.textMuted
          : col.color ?? theme.colors.text

        return h('box', { key: String(ci) },
          h('text', {
            color: textColor,
            bold: isHeader,
          }, ci === 0 ? ` ${aligned} ` : `${aligned} `),
        )
      }),
    )
  }

  const separator = h('box', { height: 1 },
    h('text', { color: theme.colors.border },
      resolved.map(col => '─'.repeat(col.width! + 2)).join('┼'),
    ),
  )

  const rows: VNode[] = [
    renderRow(null, true, -1),
    h('box', { height: 1 },
      h('text', { color: theme.colors.border },
        resolved.map(col => '─'.repeat(col.width! + 2)).join('┼'),
      ),
    ),
    ...data.flatMap((row, i) => {
      const rowNode = renderRow(row, false, i)
      return rowDividers && i < data.length - 1 ? [rowNode, separator] : [rowNode]
    }),
  ]

  return h('box', { flexDirection: 'column', width }, ...rows)
}

Table.displayName = 'Table'
