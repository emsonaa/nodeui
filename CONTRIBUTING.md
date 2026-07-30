# Contributing to NodeUI

Thank you for your interest in contributing to NodeUI.

## Development Setup

```bash
git clone https://github.com/nodeui/nodeui.git
cd nodeui
pnpm install
pnpm build
pnpm test
```

## Project Structure

This is a pnpm monorepo. All packages live in `packages/`.

```bash
packages/core        # Core runtime
packages/renderer    # ANSI renderer + layout
packages/theme       # Theme system
packages/components  # UI components
packages/hooks       # Utility hooks
packages/plugin-api  # Plugin API
```

## Workflow

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Make changes
4. Add a changeset: `pnpm changeset`
5. Push and open a PR

## Adding a New Component

1. Create `packages/components/src/<category>/<ComponentName>.ts`
2. Export from `packages/components/src/index.ts`
3. Add tests in `packages/components/src/<category>/<ComponentName>.test.ts`
4. Add docs in `docs/components/<ComponentName>.md`

### Component template

```typescript
import { h } from '@nodeui/core'
import { useTheme } from '@nodeui/core'
import type { ComponentFn, LayoutProps } from '@nodeui/core'

export interface MyComponentProps extends LayoutProps {
  // component-specific props
}

export const MyComponent: ComponentFn<MyComponentProps> = props => {
  const theme = useTheme()
  const { width, height, ...rest } = props

  return h('box', { width, height, ...rest })
}

MyComponent.displayName = 'MyComponent'
```

## Code Standards

- **TypeScript strict mode** — no `any`, no non-null assertions without a comment
- **No comments explaining what** — only comments explaining non-obvious _why_
- **No default exports** — named exports only
- **Test every public API** — aim for >80% coverage
- **One component per file**

## Commit Convention

```
feat(components): add Accordion component
fix(renderer): correct cursor position on resize
docs: update theme guide
test(core): add reconciler edge cases
chore: upgrade yoga-layout to v3.1
```

## Changesets

Every PR that changes public API needs a changeset:

```bash
pnpm changeset
# → choose affected packages
# → choose semver bump (patch/minor/major)
# → write a summary for the changelog
```

## Testing

```bash
pnpm test              # run all tests once
pnpm test:watch        # watch mode
pnpm test:coverage     # with coverage report
```

## Questions?

Open a GitHub Discussion or reach out in the community Discord.
