/**
 * NodeUI — Minimal example (no JSX, functional style).
 * Demonstrates: h(), Panel, Badge, ProgressBar, Table.
 */

import { h, render } from '@nodeui/core'
import { Panel, Badge, ProgressBar, Table, Text, Stack } from '@nodeui/components'

const servers = [
  { name: 'web-01', status: 'Running', cpu: '23%' },
  { name: 'api-01', status: 'Running', cpu: '67%' },
  { name: 'db-01',  status: 'Stopped', cpu: '0%' },
]

const columns = [
  { key: 'name' as const, header: 'Server', width: 8 },
  { key: 'status' as const, header: 'Status', width: 8 },
  { key: 'cpu' as const, header: 'CPU', width: 5, align: 'right' as const },
]

render(
  h(Panel, { title: 'Deployment', width: 40 },
    h(Stack, { gap: 1 },
      h('box', { flexDirection: 'row', gap: 1 },
        h(Badge, { variant: 'success' }, 'Production'),
        h(Badge, { variant: 'info' }, 'v2.4.1'),
      ),
      h(ProgressBar, { value: 75, width: 32 }),
      h(Table, { data: servers, columns }),
      h(Text, { color: '#94a3b8', dim: true }, 'Press Ctrl+C to exit'),
    ),
  ),
)
