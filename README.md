# NodeUI

> The reference component library for Terminal User Interfaces in Node.js

NodeUI is to terminal applications what PrimeNG is to web applications.
A complete, declarative component framework for building professional TUI apps with TypeScript.

```tsx
import { render } from '@nodeui/core'
import { Panel, Badge, ProgressBar, Table } from '@nodeui/components'

render(
  <Panel title="Deployment Status">
    <Badge variant="success">Production</Badge>
    <ProgressBar value={75} label="Build Progress" />
    <Table
      data={servers}
      columns={[
        { key: 'name', header: 'Server' },
        { key: 'status', header: 'Status' },
        { key: 'uptime', header: 'Uptime' },
      ]}
    />
  </Panel>
)
```

---

## Why NodeUI?

| Feature | Ink | Blessed | NodeUI |
|---------|-----|---------|--------|
| TypeScript-first | ✓ | ✗ | ✓ |
| React dependency | Required | — | None |
| Built-in components | 3 | ~20 | 50+ |
| Theme system | ✗ | ✗ | ✓ |
| Plugin API | ✗ | ✗ | ✓ |
| Flexbox layout | ✓ | ✗ | ✓ |
| Cell-level diffing | ✗ | ✗ | ✓ |
| ESM first | ✓ | ✗ | ✓ |

---

## Installation

```bash
pnpm add @nodeui/core @nodeui/components @nodeui/theme
```

---

## Quick Start

### Functional style

```typescript
import { render, h } from '@nodeui/core'
import { Panel, Badge, ProgressBar } from '@nodeui/components'

render(
  h(Panel, { title: 'Hello NodeUI' },
    h(Badge, { variant: 'success' }, 'Running'),
    h(ProgressBar, { value: 60 })
  )
)
```

### JSX (recommended)

```tsx
// tsconfig.json: { "jsxImportSource": "@nodeui/core" }

import { render } from '@nodeui/core'
import { Panel, Badge, ProgressBar } from '@nodeui/components'

render(
  <Panel title="Hello NodeUI">
    <Badge variant="success">Running</Badge>
    <ProgressBar value={60} />
  </Panel>
)
```

### Interactive app with state

```tsx
import { render, useState, useInput } from '@nodeui/core'
import { Panel, Text, Input, Button } from '@nodeui/components'

function App() {
  const [name, setName] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useInput((input, key) => {
    if (key.name === 'escape') process.exit(0)
  })

  if (submitted) {
    return <Panel title="Done"><Text>Hello, {name}!</Text></Panel>
  }

  return (
    <Panel title="Greeting">
      <Input
        label="Your name"
        value={name}
        onChange={setName}
        onSubmit={() => setSubmitted(true)}
      />
    </Panel>
  )
}

render(<App />)
```

---

## Components

### Layout
`Box` `Stack` `Grid` `Flex` `Panel` `Card` `Divider` `SplitView` `ScrollView`

### Display
`Text` `Badge` `Tag` `Chip` `Avatar` `Icon` `ProgressBar` `Spinner`
`Table` `Tree` `Timeline` `LogViewer` `CodeBlock` `JSONViewer` `Markdown`

### Input
`Input` `Select` `Checkbox` `Radio` `Switch` `Search` `FilePicker` `DatePicker`

### Navigation
`Tabs` `Accordion` `Breadcrumb` `Menu` `CommandPalette`

### Overlay
`Dialog` `ConfirmDialog` `Toast` `Notification`

### Data
`VirtualList`

---

## Theming

```typescript
import { ThemeProvider, createTheme, defaultTheme } from '@nodeui/theme'

const myTheme = createTheme(defaultTheme, {
  colors: {
    primary: '#7c3aed',
    success: '#10b981',
  },
})

render(
  <ThemeProvider theme={myTheme}>
    <App />
  </ThemeProvider>
)
```

---

## Plugin System

```typescript
import { createApp } from '@nodeui/core'
import { ChartsPlugin } from '@nodeui/charts'

const app = createApp(<App />)
app.use(ChartsPlugin)
app.mount()
```

---

## Packages

| Package | Description |
|---------|-------------|
| `@nodeui/core` | Core runtime, hooks, reconciler |
| `@nodeui/renderer` | ANSI renderer, cell buffer, layout engine |
| `@nodeui/theme` | Theme system and built-in themes |
| `@nodeui/components` | All 50+ UI components |
| `@nodeui/hooks` | Additional utility hooks |
| `@nodeui/plugin-api` | Plugin types and registration |

---

## Architecture

NodeUI implements a React-inspired architecture adapted for the terminal:

```
Component Tree → Fiber Tree → Layout (Yoga) → Cell Buffer → Diff → ANSI Output
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full technical deep-dive.

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## License

MIT © NodeUI Contributors
