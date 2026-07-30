import { h, useTheme } from '@nodeui/core'
import type { VNode } from '@nodeui/core'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  separator?: string
}

/**
 * A breadcrumb navigation trail.
 *
 * @example
 * h(Breadcrumb, {
 *   items: [
 *     { label: 'Home' },
 *     { label: 'Projects' },
 *     { label: 'nodeui' },
 *   ]
 * })
 */
export function Breadcrumb({ items, separator = '›' }: BreadcrumbProps): VNode {
  const theme = useTheme()

  return h('box', { flexDirection: 'row', alignItems: 'center' },
    ...items.flatMap((item, i) => {
      const isLast = i === items.length - 1
      const nodes: VNode[] = [
        h('text', {
          key: `item-${i}`,
          color: isLast ? theme.colors.text : theme.colors.textMuted,
          bold: isLast,
        }, item.label),
      ]
      if (!isLast) {
        nodes.push(
          h('text', { key: `sep-${i}`, color: theme.colors.textMuted }, ` ${separator} `),
        )
      }
      return nodes
    }),
  )
}

Breadcrumb.displayName = 'Breadcrumb'
