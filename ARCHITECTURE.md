# NodeUI — Architecture Document

> **The reference component library for Terminal User Interfaces in Node.js**

---

## 1. Vision

NodeUI is to terminal applications what PrimeNG is to web applications.  
Not a simple CLI library. Not just a command parser.  
A complete **Component Framework for Terminal User Interfaces (TUI)**.

Developers build full terminal apps declaratively:

```tsx
render(
  <Panel title="Deployment">
    <Badge variant="success">Production</Badge>
    <ProgressBar value={75} />
    <Table data={servers} columns={cols} />
    <LogViewer logs={logs} follow />
  </Panel>
)
```

The terminal is treated as an output medium like the browser — with a full component tree,
layout engine, and theme system.

---

## 2. Requirements

### Functional Requirements

| Category        | Requirement |
|-----------------|-------------|
| **Rendering**   | Only re-render changed cells (diff-based) |
| **Layout**      | Flexbox layout analogous to CSS |
| **Components**  | 50+ ready-to-use UI components |
| **Theming**     | Full token-based theme system |
| **Input**       | Keyboard and mouse input |
| **Plugins**     | Extensible via plugin system |
| **JSX**         | Optional JSX support |
| **Reactivity**  | Hook-based state management |

### Non-Functional Requirements

| Category        | Requirement |
|-----------------|-------------|
| **TypeScript**  | 100% type-safe, no `any` in public API |
| **ESM First**   | Pure ESM, no CommonJS overhead |
| **Performance** | <16ms for typical updates (60fps equivalent) |
| **Bundle Size** | Tree-shakeable, no monolithic import |
| **Dependencies**| Minimal external dependencies |
| **Stability**   | Comprehensive test suite (unit + integration) |
| **DX**          | One-liner for simple output, scales to complex dashboards |

---

## 3. Market Analysis

### Existing Ecosystem

| Library          | Language | Paradigm           | Problem |
|------------------|----------|--------------------|---------|
| **Ink**          | JS/TS    | React-based        | Couples React as a dependency, limited components, React overhead |
| **Blessed**      | JS       | Imperative Widgets | Outdated, no TypeScript, complex API |
| **Neo-Blessed**  | JS       | Blessed Fork       | Same problems as Blessed, barely maintained |
| **Terminal-kit** | JS       | Imperative API     | No component system, no TypeScript |
| **Clack**        | JS/TS    | Prompt-only        | Only for prompts, not a general framework |
| **Ora**          | JS/TS    | Spinner-only       | Single-purpose |
| **Chalk**        | JS/TS    | Coloring-only      | No layout, no component system |
| **Bubble Tea**   | Go       | Elm Architecture   | Go-specific |
| **Textual**      | Python   | CSS + Widgets      | Python-specific |
| **Rich**         | Python   | Output-only        | Not interactive, Python-specific |

### Unsolved Problems in the Ecosystem

1. **No modern TypeScript-first TUI framework** for Node.js
2. **No declarative component system** with a clean props API
3. **No real Flexbox layout** for terminal
4. **No plugin system** for community components
5. **No accessibility considerations** (screen reader hints, color contrast)
6. **No standardized component API** — every library does it differently
7. **No theme system** with design tokens
8. **No virtual diffing** at cell level — everything is re-rendered
9. **Ink** is the closest — but React as a required dependency is too heavy for simple tools

### Strengths of Ink (our closest competitor)

- Familiar React API
- Hooks work
- JSX support

### Weaknesses of Ink

- React as a mandatory dependency (3MB+)
- React's reconciler is optimized for DOM, not terminal
- Limited built-in components (only Box/Text/Newline)
- No theme system
- No plugin system
- Performance: React's reconciler overhead for terminal

### NodeUI's Differentiation

1. **Own lightweight reconciler** — no React, but React-like API
2. **50+ built-in components** with consistent API
3. **Token-based theme system**
4. **Plugin ecosystem** from day one
5. **Yoga Layout** as the flexbox engine
6. **Cell-level diffing** for minimal ANSI output

---

## 4. System Architecture

### Rendering Pipeline

```
Developer writes Component Tree
        │
        ▼
┌─────────────────────┐
│   JSX / h()         │  createElement — creates VNode tree
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Reconciler        │  Processes VNode tree into Fiber tree
│   (Work Loop)       │  Calls component functions
│                     │  Manages hooks (useState, useEffect...)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Layout Engine     │  Yoga-based Flexbox calculation
│   (Yoga Adapter)    │  Computes x, y, width, height for each Fiber
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Painter           │  Components paint themselves into Cell Buffer
│   (Cell Buffer)     │  Each cell: char + fg + bg + attrs
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Diff Engine       │  Compares new buffer with old buffer
│                     │  Finds only changed cells
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   ANSI Renderer     │  Writes minimal ANSI escape codes
│                     │  Cursor positioning, colors, attributes
└──────────┬──────────┘
           │
           ▼
        Terminal (stdout)
```

### Update Cycle

```
useState setter called
        │
        ▼
┌─────────────────────┐
│   Scheduler         │  Batches updates, prevents flicker
│   setImmediate()    │  Multiple setState in one frame → one render
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Reconciler        │  Re-processes only affected fibers
│   (Selective)       │  Subtree invalidation
└──────────┬──────────┘
           │
           ▼
    Layout → Paint → Diff → ANSI Output
    (only changed regions)
```

---

## 5. Package Structure

```
nodeui/                          # Monorepo Root
├── packages/
│   ├── core/                    # @nodeui/core
│   │   ├── src/
│   │   │   ├── types.ts         # All core types (VNode, Fiber, Cell, Hook...)
│   │   │   ├── h.ts             # createElement / h() function
│   │   │   ├── jsx-runtime.ts   # React-JSX-compatible runtime
│   │   │   ├── fiber.ts         # Fiber structure and operations
│   │   │   ├── reconciler.ts    # Work-Loop, Fiber-Diff, Commit
│   │   │   ├── scheduler.ts     # Update batching
│   │   │   ├── context.ts       # createContext / useContext
│   │   │   └── hooks/
│   │   │       ├── useState.ts
│   │   │       ├── useEffect.ts
│   │   │       ├── useRef.ts
│   │   │       ├── useMemo.ts
│   │   │       ├── useInput.ts   # Keyboard input hook
│   │   │       ├── useFocus.ts   # Focus management hook
│   │   │       └── useTheme.ts   # Theme access hook
│   │   └── package.json
│   │
│   ├── renderer/                # @nodeui/renderer
│   │   ├── src/
│   │   │   ├── cell.ts          # Cell type and operations
│   │   │   ├── buffer.ts        # ScreenBuffer (2D cell array)
│   │   │   ├── differ.ts        # Buffer diff algorithm
│   │   │   ├── ansi.ts          # ANSI escape code generator
│   │   │   ├── painter.ts       # Component → Cell Buffer painter
│   │   │   ├── layout.ts        # Yoga layout engine integration
│   │   │   ├── input.ts         # stdin key/mouse event handler
│   │   │   └── render.ts        # render() main function
│   │   └── package.json
│   │
│   ├── theme/                   # @nodeui/theme
│   │   ├── src/
│   │   │   ├── types.ts         # Theme interface definition
│   │   │   ├── default.ts       # Default dark theme
│   │   │   ├── light.ts         # Light theme
│   │   │   └── provider.ts      # ThemeProvider component
│   │   └── package.json
│   │
│   ├── components/              # @nodeui/components
│   │   ├── src/
│   │   │   ├── layout/          # Box, Stack, Grid, Flex, Panel, Card, Divider
│   │   │   ├── display/         # Text, Badge, Tag, Chip, ProgressBar, Spinner,
│   │   │   │                    # Table, Tree, Timeline, LogViewer, CodeBlock,
│   │   │   │                    # JSONViewer, Markdown, Avatar, Icon
│   │   │   ├── input/           # Input, Select, Checkbox, Radio, Switch,
│   │   │   │                    # Search, FilePicker, DatePicker
│   │   │   ├── navigation/      # Tabs, Accordion, Breadcrumb, Menu
│   │   │   ├── overlay/         # Dialog, ConfirmDialog, Toast, Notification
│   │   │   ├── data/            # VirtualList, ScrollView
│   │   │   └── terminal/        # SplitView, CommandPalette, Terminal
│   │   └── package.json
│   │
│   ├── hooks/                   # @nodeui/hooks
│   │   ├── src/
│   │   │   ├── useDebounce.ts
│   │   │   ├── useInterval.ts
│   │   │   ├── useKeymap.ts
│   │   │   ├── useTerminalSize.ts
│   │   │   ├── useClipboard.ts
│   │   │   └── useAsync.ts
│   │   └── package.json
│   │
│   └── plugin-api/              # @nodeui/plugin-api
│       ├── src/
│       │   ├── types.ts         # Plugin interface
│       │   ├── registry.ts      # Component & Theme registry
│       │   └── index.ts
│       └── package.json
│
├── examples/
│   ├── dashboard/               # Complex dashboard example
│   ├── simple/                  # Minimal example
│   ├── interactive/             # Interactive inputs
│   └── themes/                  # Theme examples
│
├── docs/
│   ├── getting-started.md
│   ├── architecture.md
│   ├── components/
│   ├── theming.md
│   └── plugins.md
│
├── .github/workflows/ci.yml
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── vitest.config.ts
```

---

## 6. Rendering Engine

### VNode (Virtual Node)

VNode is what the developer writes. It is the VDom equivalent in React.

```typescript
interface VNode {
  type: string | ComponentFn<any>  // 'box' | 'text' | Panel | ...
  key?: string | number | null
  props: Record<string, any>
}
```

### Fiber

Fiber is the internal work unit of the reconciler. Each VNode becomes a Fiber.
Fibers form a doubly-linked tree (child + sibling + parent).

```typescript
interface Fiber {
  type: string | ComponentFn<any>
  key?: string | number | null
  props: Record<string, any>
  // Tree navigation
  parent: Fiber | null
  child: Fiber | null
  sibling: Fiber | null
  // For diffing
  alternate: Fiber | null      // The fiber from the previous render
  effectTag: EffectTag         // 'mount' | 'update' | 'unmount'
  // Hooks state (function components only)
  hooks: Hook[]
  hookIndex: number
  // Layout (computed by Yoga)
  layout: Layout | null
  yogaNode: YogaNode | null
}
```

### Work Loop

Inspired by React's Concurrent Mode work loop. Processes fibers unit by unit.

```
render(vnode)
  → wipRoot = createFiber(vnode)
  → workInProgress = wipRoot
  → setImmediate(workLoop)

workLoop():
  while (workInProgress != null):
    workInProgress = performUnitOfWork(workInProgress)
  commitRoot()

performUnitOfWork(fiber):
  if fiber.type is function:
    → Set currentFiber = fiber, hookIndex = 0
    → Call fiber.type(fiber.props) → get children VNodes
    → Reconcile children (create/update/delete child fibers)
  if fiber.type is string ('box', 'text'):
    → Create/Update YogaNode for layout
    → Reconcile children
  → Return next work unit (child → sibling → uncle)

commitRoot():
  → Traverse fiber tree (depth-first)
  → For each fiber: YogaNode.calculateLayout()
  → Painter: paint each fiber into new ScreenBuffer
  → Differ: compare with old buffer
  → ANSIRenderer: write only deltas
```

---

## 7. Virtual Terminal DOM — Cell Buffer

The terminal is a 2D grid of cells. Each cell has:

```typescript
interface Cell {
  char: string    // One Unicode character
  fg: Color | null
  bg: Color | null
  bold: boolean
  dim: boolean
  italic: boolean
  underline: boolean
  blink: boolean
  inverse: boolean
  strikethrough: boolean
}

type Color =
  | string           // '#ff0000' | 'red'
  | { r: number; g: number; b: number }
  | number           // 256-color index
  | null             // Terminal default
```

The ScreenBuffer is a `Cell[][]` array with `[row][col]` indexing:

```typescript
class ScreenBuffer {
  cells: Cell[][]
  width: number
  height: number

  get(x: number, y: number): Cell
  set(x: number, y: number, cell: Partial<Cell>): void
  fill(x: number, y: number, w: number, h: number, cell: Partial<Cell>): void
}
```

---

## 8. Layout Engine

NodeUI uses [Yoga Layout](https://yogalayout.dev/) — the same Flexbox engine as React Native.

**Why Yoga?**
- Battle-tested (React Native, Meta, Hermes)
- Full Flexbox implementation
- WebAssembly-based → no native build step
- Identical API to CSS Flexbox

**Layout Props (host components):**

```typescript
interface LayoutProps {
  width?: number | `${number}%` | 'auto'
  height?: number | `${number}%` | 'auto'
  minWidth?: number
  maxWidth?: number
  minHeight?: number
  maxHeight?: number

  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse'
  flexWrap?: 'nowrap' | 'wrap' | 'wrap-reverse'
  flex?: number
  flexGrow?: number
  flexShrink?: number
  flexBasis?: number | 'auto'
  alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'
  alignSelf?: 'auto' | 'flex-start' | 'flex-end' | 'center' | 'stretch'
  justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly'

  padding?: number
  paddingX?: number
  paddingY?: number
  paddingTop?: number
  paddingBottom?: number
  paddingLeft?: number
  paddingRight?: number

  margin?: number
  marginX?: number
  marginY?: number
  marginTop?: number
  marginBottom?: number
  marginLeft?: number
  marginRight?: number

  position?: 'relative' | 'absolute'
  top?: number
  bottom?: number
  left?: number
  right?: number
}
```

---

## 9. Diff Algorithm

**Double Buffering:** NodeUI holds two ScreenBuffers — `current` and `previous`.

After each render cycle:

```
for each row y:
  for each col x:
    if current[y][x] differs from previous[y][x]:
      mark (y, x) as dirty

for each row with dirty cells:
  group consecutive dirty cells into runs
  for each run:
    moveCursor(run.startX, y)
    for each cell in run:
      write ANSI codes for the cell
```

**Optimizations:**
1. **Dirty-row bitmap:** tracks which rows have changed at all
2. **Run-length compression:** consecutive identical cells are written once
3. **State tracking:** current ANSI state is tracked; only changed attributes are re-emitted
4. **Cursor optimization:** relative moves (`\x1b[nC`) instead of absolute when cheaper

**Cell equality check:**

```typescript
function cellsEqual(a: Cell, b: Cell): boolean {
  return (
    a.char === b.char &&
    colorsEqual(a.fg, b.fg) &&
    colorsEqual(a.bg, b.bg) &&
    a.bold === b.bold &&
    a.dim === b.dim &&
    a.italic === b.italic &&
    a.underline === b.underline &&
    a.inverse === b.inverse
  )
}
```

---

## 10. Component System

### Two Component Types

**1. Host Components** (`string` type) — primitive terminal elements:
- `'box'` — container with Flexbox layout and optional border
- `'text'` — text output with styling

Host components have direct Yoga and Painter implementations.

**2. Function Components** — composable UI code:
- Receive props + children
- Call hooks
- Return a VNode

```typescript
type ComponentFn<P extends object = {}> =
  (props: P & { children?: Children }) => VNode | null
```

### Component Composition

All high-level components (Panel, Card, Table...) are function components
that use host components (`box`, `text`) as primitives.

```typescript
const Panel: ComponentFn<PanelProps> = ({ title, children, ...layout }) => {
  const theme = useTheme()
  return h('box', {
    flexDirection: 'column',
    borderStyle: 'rounded',
    borderColor: theme.colors.border,
    ...layout,
  },
    title && h('box', { paddingBottom: 1 },
      h('text', { bold: true, color: theme.colors.text }, title)
    ),
    h('box', { flex: 1 }, children)
  )
}
```

---

## 11. Theme System

### Theme Tokens

```typescript
interface Theme {
  colors: {
    primary: Color
    secondary: Color
    success: Color
    warning: Color
    danger: Color
    info: Color
    background: Color
    surface: Color
    surfaceHover: Color
    text: Color
    textMuted: Color
    textInverse: Color
    border: Color
    borderFocus: Color
    focus: Color
    selection: Color
  }
  spacing: { xs: number; sm: number; md: number; lg: number; xl: number }
  typography: { bold: boolean; dim: boolean }
  icons: {
    success: string   // '✓'
    error: string     // '✗'
    warning: string   // '⚠'
    info: string      // 'ℹ'
    loading: string   // '●'
    arrow: string     // '→'
  }
  spinner: { frames: string[]; interval: number }
}
```

### Theme Provider

```tsx
<ThemeProvider theme={darkTheme}>
  <App />
</ThemeProvider>
```

All components read the theme via `useTheme()`. Theme is passed via Context.
No global state — fully composable.

### Theme Extension

```typescript
const myTheme = createTheme(defaultTheme, {
  colors: {
    primary: '#7c3aed',
    success: '#10b981',
  }
})
```

---

## 12. Event System

### Keyboard Events

```typescript
interface KeyEvent {
  input: string
  key: {
    name: string    // 'a', 'return', 'escape', 'up', 'tab', ...
    ctrl: boolean
    meta: boolean
    shift: boolean
    sequence: string
  }
}
```

### Focus Management

Each focusable component registers in the FocusManager:
- Tab/Shift+Tab navigates through focusable elements
- Focus ring is visually controlled via theme
- `useFocus()` hook provides `{ focused, focus, blur }`

### Mouse Events (optional, if terminal supports it)

```typescript
interface MouseEvent {
  type: 'click' | 'rightClick' | 'scroll' | 'move'
  x: number
  y: number
  ctrl: boolean
  meta: boolean
}
```

Mouse support is activated via `\x1b[?1000h` (DECSET 1000).

---

## 13. Plugin API

```typescript
interface NodeUIPlugin {
  name: string
  version: string
  install(app: NodeUIApp): void
}

interface NodeUIApp {
  component(name: string, component: ComponentFn): void
  theme(partialTheme: Partial<Theme>): void
  hook(name: string, fn: Function): void
}

// Registration
app.use(ChartsPlugin)
app.use(myThemePlugin)
```

Plugins can:
1. Register new components globally
2. Extend the default theme
3. Add global hooks

---

## 14. State Management

NodeUI uses a **hooks-based state system**, identical to React hooks.

### Implementation

Hooks work via a **Fiber context stack**:
1. When a function component is called: `currentFiber = fiber`, `hookIndex = 0`
2. Each `useState()` call: reads `fiber.hooks[hookIndex++]`
3. On first render: initializes the hook with the initial value
4. On updates: returns the cached state

### Batching

Multiple `setState()` calls in one event handler are batched:

```typescript
// No batching problem — only one render
onClick(() => {
  setCount(c => c + 1)   // not immediately rendered
  setName('updated')     // not immediately rendered
  // → one single render cycle at the end of the event handler
})
```

---

## 15. Animation System

Animations are implemented via `useInterval()` + `useState()`:

```typescript
// Internally in Spinner:
const [frame, setFrame] = useState(0)
useInterval(() => {
  setFrame(f => (f + 1) % frames.length)
}, 80)
```

---

## 16. Testing Strategy

### Unit Tests (Vitest)

- Hooks in isolation via `renderHook()` helper
- Reconciler: fiber tree structure verification
- Differ: cell-level diff verification
- ANSI renderer: escape code output verification

### Integration Tests

- Full render tests via `renderToString()` (no terminal required, text only)
- Snapshot tests for components

### Visual Regression Tests

- `renderToAnsi()` → string snapshot
- Comparison with terminal emulator (optional: node-pty)

```typescript
import { renderToString } from '@nodeui/renderer/test'

test('Panel renders title', () => {
  const output = renderToString(
    h(Panel, { title: 'Hello', width: 20 })
  )
  expect(output).toMatchSnapshot()
})
```

---

## 17. Public API

```typescript
// @nodeui/core — Core runtime
export { h, Fragment }
export { render }
export { useState, useEffect, useRef, useMemo, useCallback,
         useContext, useInput, useFocus, useTheme, useTerminalSize }

// @nodeui/theme — Theming
export { ThemeProvider, createTheme, defaultTheme, lightTheme }

// @nodeui/components — UI components
export { Panel, Card, Box, Stack, Grid, Flex, Text, Badge, Tag, Chip,
         Divider, ProgressBar, Spinner, Table, Tree, Tabs, Accordion,
         Input, Select, Checkbox, Radio, Switch, Search, Dialog,
         ConfirmDialog, Toast, Menu, Breadcrumb, LogViewer, CodeBlock,
         JSONViewer, Markdown, Timeline, ScrollView, VirtualList,
         SplitView, CommandPalette }

// @nodeui/plugin-api — Plugin system
export { createPlugin, defineComponent }
```

---

## 18. Roadmap

### v0.1 — Foundation (Alpha)

- [x] Core runtime (VNode, Fiber, Reconciler)
- [x] Hooks (useState, useEffect, useRef, useMemo, useInput, useFocus)
- [x] Cell buffer + diff engine
- [x] ANSI renderer
- [x] Yoga layout engine
- [x] Theme system (Default + Light)
- [x] Core components: Box, Text, Panel, Card, Badge, ProgressBar, Spinner, Table, Input, Select
- [x] JSX support

### v0.2 — Component Library (Beta)

- [ ] All planned components
- [ ] Mouse support
- [ ] Animation system
- [ ] Plugin API
- [ ] Full documentation
- [ ] Example apps

### v0.3 — Ecosystem (RC)

- [ ] VSCode extension (preview in editor)
- [ ] Storybook-like component explorer
- [ ] Community plugin registry
- [ ] Accessibility audit
- [ ] Performance benchmarks

### v1.0 — Stable

- [ ] Stable API
- [ ] Full test coverage (>90%)
- [ ] Production battle-tested
- [ ] Funding / sponsoring setup
- [ ] Logo + website

---

## Design Philosophy

**Inspired, not copied**

| Inspired by       | What we take |
|-------------------|--------------|
| React             | Hooks, Fiber architecture, Virtual Tree |
| PrimeNG           | Component breadth, API consistency, theme system |
| SolidJS           | Performance, minimal overhead |
| Yoga / React Native | Layout engine |
| Textual (Python)  | TUI paradigms, CSS-like layout |
| Bubble Tea (Go)   | Message-based updates as optional strategy |

**Architectural Principles**

1. **Separation of concerns:** Each layer knows only its adjacent layer
2. **Composability:** Everything is assembled from smaller parts
3. **Performance by default:** Double buffering, diff, batch updates
4. **TypeScript first:** No internal `any`, full generics
5. **Testability:** Every layer is testable in isolation (no real terminal required)
