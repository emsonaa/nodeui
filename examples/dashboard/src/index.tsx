/**
 * NodeUI Dashboard Example
 *
 * Demonstrates: Panel, Table, Badge, ProgressBar, Spinner, LogViewer,
 * Timeline, Tabs, JSONViewer, useKeymap, useInterval, useAsync.
 */

import { render, useState, useEffect } from '@nodeui/core'
import {
  Panel,
  Box,
  Stack,
  HStack,
  Text,
  Badge,
  ProgressBar,
  Spinner,
  Table,
  LogViewer,
  Timeline,
  Tabs,
  JSONViewer,
  Divider,
  Breadcrumb,
} from '@nodeui/components'
import { ThemeProvider } from '@nodeui/theme'
import { useKeymap, useInterval, useTerminalSize } from '@nodeui/hooks'
import type { LogEntry, TableColumn, TimelineItem, TabItem } from '@nodeui/components'
import type { VNode } from '@nodeui/core'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Server {
  name: string
  status: 'running' | 'stopped' | 'error'
  cpu: number
  memory: number
  uptime: string
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const INITIAL_SERVERS: Server[] = [
  { name: 'web-01', status: 'running', cpu: 23, memory: 67, uptime: '14d 3h' },
  { name: 'web-02', status: 'running', cpu: 45, memory: 72, uptime: '14d 3h' },
  { name: 'api-01', status: 'running', cpu: 78, memory: 85, uptime: '7d 12h' },
  { name: 'db-01',  status: 'stopped', cpu: 0,  memory: 12, uptime: '—' },
  { name: 'cache-01', status: 'error', cpu: 95, memory: 91, uptime: '2h 17m' },
]

const TIMELINE_ITEMS: TimelineItem[] = [
  { id: 1, label: 'Build complete', status: 'done', timestamp: '12:01', description: 'All tests passed' },
  { id: 2, label: 'Deploy to staging', status: 'done', timestamp: '12:03' },
  { id: 3, label: 'Integration tests', status: 'active', description: 'Running 47/120...' },
  { id: 4, label: 'Deploy to production', status: 'pending' },
  { id: 5, label: 'Smoke tests', status: 'pending' },
]

const DEPLOY_CONFIG = {
  environment: 'production',
  region: 'eu-west-1',
  replicas: 3,
  image: 'registry.example.com/app:v2.4.1',
  resources: {
    cpu: '500m',
    memory: '512Mi',
  },
  env: {
    NODE_ENV: 'production',
    LOG_LEVEL: 'info',
  },
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const SERVER_COLUMNS: TableColumn<Server>[] = [
  {
    key: 'name',
    header: 'Server',
    width: 10,
    render: (v, row) =>
      row.status === 'running' ? `● ${v}` : row.status === 'error' ? `✗ ${v}` : `○ ${v}`,
  },
  {
    key: 'status',
    header: 'Status',
    width: 8,
    render: v =>
      v === 'running' ? 'Running' : v === 'error' ? 'Error' : 'Stopped',
  },
  { key: 'cpu',    header: 'CPU%',   width: 6, align: 'right', render: v => `${v}%` },
  { key: 'memory', header: 'MEM%',   width: 6, align: 'right', render: v => `${v}%` },
  { key: 'uptime', header: 'Uptime', width: 8 },
]

function StatusBar({ servers }: { servers: Server[] }): VNode {
  const running = servers.filter(s => s.status === 'running').length
  const errors = servers.filter(s => s.status === 'error').length

  return (
    <HStack gap={2} paddingLeft={1}>
      <Badge variant="success">{running} running</Badge>
      {errors > 0 && <Badge variant="danger">{errors} error</Badge>}
      <Badge variant="default">{servers.length} total</Badge>
    </HStack>
  )
}

function OverviewTab({ servers, buildProgress, logs }: {
  servers: Server[]
  buildProgress: number
  logs: LogEntry[]
}): VNode {
  return (
    <Stack gap={1}>
      <Panel title="Servers" height={14}>
        <StatusBar servers={servers} />
        <Table data={servers} columns={SERVER_COLUMNS} selectedIndex={0} />
      </Panel>

      <HStack gap={1}>
        <Panel title="Build Progress" width={35}>
          <Spinner label="Deploying v2.4.1..." />
          <ProgressBar value={buildProgress} width={28} label="build" />
          <ProgressBar value={buildProgress * 0.6} width={28} label="tests" />
        </Panel>

        <Panel title="Deploy Steps" flex={1}>
          <Timeline items={TIMELINE_ITEMS} />
        </Panel>
      </HStack>

      <Panel title="Logs" height={10}>
        <LogViewer logs={logs} follow height={7} />
      </Panel>
    </Stack>
  )
}

function ConfigTab(): VNode {
  return (
    <Panel title="Deploy Configuration">
      <JSONViewer data={DEPLOY_CONFIG} />
    </Panel>
  )
}

// ─── Main App ─────────────────────────────────────────────────────────────────

function Dashboard(): VNode {
  const { columns } = useTerminalSize()
  const [servers, setServers] = useState(INITIAL_SERVERS)
  const [buildProgress, setBuildProgress] = useState(0)
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 1, level: 'info', message: 'NodeUI Dashboard started', timestamp: new Date() },
  ])

  // Simulate progress
  useInterval(() => {
    setBuildProgress(p => Math.min(100, p + 2))
  }, 200)

  // Simulate log stream
  useInterval(() => {
    const messages = [
      { level: 'info' as const, message: 'Health check passed' },
      { level: 'debug' as const, message: 'Cache hit ratio: 94%' },
      { level: 'warn' as const, message: 'High memory on cache-01' },
      { level: 'success' as const, message: 'Replica web-03 registered' },
      { level: 'error' as const, message: 'Connection timeout on db-02' },
    ]
    const pick = messages[Math.floor(Math.random() * messages.length)]!
    setLogs(prev => [
      ...prev.slice(-100),
      { id: Date.now(), level: pick.level, message: pick.message, timestamp: new Date() },
    ])
  }, 1500)

  // Keyboard shortcuts
  useKeymap([
    { key: 'q', action: () => process.exit(0) },
    { key: 'c', ctrl: true, action: () => process.exit(0) },
    { key: 'r', action: () => setBuildProgress(0) },
  ])

  const TABS: TabItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      content: () => <OverviewTab servers={servers} buildProgress={buildProgress} logs={logs} />,
    },
    {
      id: 'config',
      label: 'Config',
      content: () => <ConfigTab />,
    },
  ]

  return (
    <Box flexDirection="column" width={columns}>
      {/* Header */}
      <Box
        flexDirection="row"
        alignItems="center"
        paddingLeft={2}
        paddingRight={2}
        paddingTop={1}
        paddingBottom={1}
      >
        <Text bold color="#6366f1">NodeUI Dashboard</Text>
        <Box flex={1} />
        <Breadcrumb items={[{ label: 'Home' }, { label: 'Projects' }, { label: 'my-app' }]} />
        <Box flex={1} />
        <Text dim>q: quit  r: reset  Tab: switch tabs</Text>
      </Box>

      <Divider width={columns} />

      {/* Content */}
      <Tabs items={TABS} width={columns} />
    </Box>
  )
}

// ─── Entry point ──────────────────────────────────────────────────────────────

render(<Dashboard />)
