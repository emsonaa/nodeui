import { useContext } from './useContext.js'
import { ThemeContext } from '../themeContext.js'
import type { Theme } from '../themeContext.js'

export type { Theme }

/**
 * Returns the current theme from the nearest ThemeProvider.
 * Falls back to the default theme if no provider is present.
 */
export function useTheme(): Theme {
  return useContext(ThemeContext)
}
