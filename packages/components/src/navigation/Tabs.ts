import { h, useState, useTheme, useInput } from '@nodeui/core'
import type { VNode, Children } from '@nodeui/core'

export interface TabItem {
  id: string
  label: string
  content: () => VNode
  disabled?: boolean
}

interface TabsProps {
  items: TabItem[]
  defaultTab?: string
  onChange?: (id: string) => void
  width?: number
}

/**
 * A tabbed navigation component.
 *
 * @example
 * h(Tabs, {
 *   items: [
 *     { id: 'overview', label: 'Overview', content: () => h(OverviewPanel) },
 *     { id: 'logs', label: 'Logs', content: () => h(LogPanel) },
 *   ]
 * })
 */
export function Tabs({ items, defaultTab, onChange, width }: TabsProps): VNode {
  const theme = useTheme()
  const [activeId, setActiveId] = useState(defaultTab ?? items[0]?.id ?? '')

  useInput((_, key) => {
    if (key.name !== 'tab') return
    const idx = items.findIndex(t => t.id === activeId)
    if (key.shift) {
      // Previous tab
      for (let i = idx - 1; i >= 0; i--) {
        const tab = items[i]!
        if (!tab.disabled) { activate(tab.id); break }
      }
    } else {
      // Next tab
      for (let i = idx + 1; i < items.length; i++) {
        const tab = items[i]!
        if (!tab.disabled) { activate(tab.id); break }
      }
    }
  })

  function activate(id: string): void {
    setActiveId(id)
    onChange?.(id)
  }

  const activeTab = items.find(t => t.id === activeId)

  return h('box', { flexDirection: 'column', width },
    // Tab bar
    h('box', { flexDirection: 'row', borderStyle: 'none' },
      ...items.map(tab => {
        const isActive = tab.id === activeId
        return h('box', {
          key: tab.id,
          paddingLeft: 2,
          paddingRight: 2,
          backgroundColor: isActive ? theme.colors.surface : undefined,
          borderStyle: isActive ? 'none' : 'none',
        },
          h('text', {
            color: isActive ? theme.colors.primary : tab.disabled ? theme.colors.textMuted : theme.colors.text,
            bold: isActive,
            underline: isActive,
          }, tab.label),
        )
      }),
    ),
    // Separator line
    h('box', { height: 1 },
      h('text', { color: theme.colors.border }, '─'.repeat(width ?? 40)),
    ),
    // Active tab content
    activeTab ? activeTab.content() : null,
  )
}

Tabs.displayName = 'Tabs'
