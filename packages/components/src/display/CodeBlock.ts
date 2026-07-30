import { h, useTheme } from '@nodeui/core'
import type { VNode } from '@nodeui/core'

interface CodeBlockProps {
  /** Source code to display. */
  code: string
  /** Language hint (shown in top-right corner). */
  language?: string
  /** Show line numbers. Default: true. */
  lineNumbers?: boolean
  /** Highlight these line numbers (1-indexed). */
  highlightLines?: number[]
  width?: number
}

/**
 * A syntax-styled code block. No actual syntax highlighting engine is bundled —
 * colors are applied via structural heuristics for common patterns.
 * For full syntax highlighting, use a plugin.
 *
 * @example
 * h(CodeBlock, {
 *   language: 'typescript',
 *   code: `const x = 42\nconsole.log(x)`,
 * })
 */
export function CodeBlock({
  code,
  language,
  lineNumbers = true,
  highlightLines = [],
  width,
}: CodeBlockProps): VNode {
  const theme = useTheme()
  const lines = code.split('\n')
  const lineNumWidth = lineNumbers ? String(lines.length).length + 1 : 0

  return h('box', {
    flexDirection: 'column',
    backgroundColor: theme.colors.surface,
    borderStyle: 'single',
    borderColor: theme.colors.border,
    width,
    padding: 1,
  },
    // Header
    language
      ? h('box', { flexDirection: 'row', marginBottom: 1 },
          h('box', { flex: 1 }),
          h('text', { color: theme.colors.textMuted, dim: true }, language),
        )
      : null,

    // Lines
    ...lines.map((line, i) => {
      const lineNum = i + 1
      const isHighlighted = highlightLines.includes(lineNum)

      return h('box', {
        key: String(i),
        flexDirection: 'row',
        backgroundColor: isHighlighted ? theme.colors.selection : undefined,
      },
        lineNumbers
          ? h('text', { color: theme.colors.textMuted, dim: true },
              String(lineNum).padStart(lineNumWidth) + '  ',
            )
          : null,
        h('text', { color: theme.colors.text }, line || ' '),
      )
    }),
  )
}

CodeBlock.displayName = 'CodeBlock'
