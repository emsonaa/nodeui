import { h, ThemeContext } from '@nodeui/core'
import type { Theme, Children, VNode } from '@nodeui/core'

interface ThemeProviderProps {
  theme: Theme
  children?: Children
}

/**
 * Provides a theme to all descendant components via context.
 * Nest multiple ThemeProviders to scope themes to subtrees.
 *
 * @example
 * render(
 *   <ThemeProvider theme={violetTheme}>
 *     <App />
 *   </ThemeProvider>
 * )
 */
export function ThemeProvider({ theme, children }: ThemeProviderProps): VNode {
  return h(ThemeContext.Provider, { value: theme }, children as VNode)
}

ThemeProvider.displayName = 'ThemeProvider'
