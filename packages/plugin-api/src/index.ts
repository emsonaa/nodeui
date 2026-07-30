import type { ComponentFn, AnyProps, Theme } from '@nodeui/core'

// ─── Plugin types ─────────────────────────────────────────────────────────────

export interface NodeUIPlugin {
  /** Unique plugin name. Used as namespace for its components. */
  name: string
  /** Semantic version string. */
  version: string
  /** Called when the plugin is installed via app.use(plugin). */
  install(app: NodeUIApp): void
}

export interface NodeUIApp {
  /** Register a component globally. After registration, it's available by name. */
  component<P extends AnyProps>(name: string, component: ComponentFn<P>): void

  /** Merge partial theme overrides into the app's active theme. */
  theme(overrides: Partial<Theme>): void

  /** Register a global hook that runs before every render. */
  beforeRender(hook: () => void): void

  /** Register a global hook that runs after every render. */
  afterRender(hook: () => void): void
}

// ─── Plugin registry ──────────────────────────────────────────────────────────

const globalComponents = new Map<string, ComponentFn<AnyProps>>()
const beforeRenderHooks: Array<() => void> = []
const afterRenderHooks: Array<() => void> = []

function createApp(): NodeUIApp {
  const app: NodeUIApp = {
    component<P extends AnyProps>(name: string, component: ComponentFn<P>): void {
      globalComponents.set(name, component as ComponentFn<AnyProps>)
    },
    theme(_overrides: Partial<Theme>): void {
      // Implemented by the renderer — merges overrides into active ThemeContext
    },
    beforeRender(hook: () => void): void {
      beforeRenderHooks.push(hook)
    },
    afterRender(hook: () => void): void {
      afterRenderHooks.push(hook)
    },
  }
  return app
}

const _app = createApp()

/**
 * Install a plugin into the NodeUI runtime.
 *
 * @example
 * import { use } from '@nodeui/plugin-api'
 * import { ChartsPlugin } from '@nodeui/charts'
 * use(ChartsPlugin)
 */
export function use(plugin: NodeUIPlugin): void {
  plugin.install(_app)
}

/**
 * Get a globally registered component by name.
 */
export function getComponent(name: string): ComponentFn<AnyProps> | undefined {
  return globalComponents.get(name)
}

// ─── Plugin helper: createPlugin ─────────────────────────────────────────────

/**
 * Helper to define a plugin with full type inference.
 *
 * @example
 * export const MyPlugin = createPlugin({
 *   name: 'my-plugin',
 *   version: '1.0.0',
 *   install(app) {
 *     app.component('MyWidget', MyWidget)
 *   }
 * })
 */
export function createPlugin(definition: NodeUIPlugin): NodeUIPlugin {
  return definition
}

// ─── Component definition helper ─────────────────────────────────────────────

/**
 * Define a typed component with a displayName.
 *
 * @example
 * export const MyWidget = defineComponent<MyWidgetProps>('MyWidget', props => {
 *   return h(Box, props)
 * })
 */
export function defineComponent<P extends AnyProps>(
  name: string,
  fn: ComponentFn<P>,
): ComponentFn<P> & { displayName: string } {
  const component = fn as ComponentFn<P> & { displayName: string }
  component.displayName = name
  return component
}

export { _app as app }
