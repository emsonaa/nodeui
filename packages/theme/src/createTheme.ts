import type { Theme } from '@nodeui/core'

type DeepPartial<T> = T extends object
  ? { [P in keyof T]?: DeepPartial<T[P]> }
  : T

/**
 * Create a new theme by merging overrides into a base theme.
 * Only the specified keys are overridden — unspecified keys keep their base values.
 *
 * @example
 * const violetTheme = createTheme(defaultTheme, {
 *   colors: { primary: '#7c3aed', secondary: '#6d28d9' }
 * })
 */
export function createTheme(base: Theme, overrides: DeepPartial<Theme>): Theme {
  return deepMerge(base, overrides) as Theme
}

function deepMerge(target: object, source: object): object {
  const result = { ...target }
  for (const key of Object.keys(source) as (keyof typeof source)[]) {
    const sourceVal = source[key]
    const targetVal = (target as Record<string, unknown>)[key as string]
    if (
      sourceVal !== null &&
      typeof sourceVal === 'object' &&
      !Array.isArray(sourceVal) &&
      targetVal !== null &&
      typeof targetVal === 'object'
    ) {
      ;(result as Record<string, unknown>)[key as string] = deepMerge(
        targetVal as object,
        sourceVal as object,
      )
    } else {
      ;(result as Record<string, unknown>)[key as string] = sourceVal
    }
  }
  return result
}
