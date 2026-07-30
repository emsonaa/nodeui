import { useInput } from '@nodeui/core'
import type { Key } from '@nodeui/core'

type KeymapEntry = {
  key: string
  ctrl?: boolean
  meta?: boolean
  shift?: boolean
  action: () => void
}

/**
 * Bind multiple keyboard shortcuts declaratively.
 *
 * @example
 * useKeymap([
 *   { key: 'q', action: () => process.exit(0) },
 *   { key: 'r', ctrl: true, action: reload },
 *   { key: 'up', action: selectPrev },
 *   { key: 'down', action: selectNext },
 * ])
 */
export function useKeymap(keymap: KeymapEntry[]): void {
  useInput((input, key: Key) => {
    for (const binding of keymap) {
      const nameMatches = key.name === binding.key || input === binding.key
      const ctrlMatches = (binding.ctrl ?? false) === key.ctrl
      const metaMatches = (binding.meta ?? false) === key.meta
      const shiftMatches = (binding.shift ?? false) === key.shift

      if (nameMatches && ctrlMatches && metaMatches && shiftMatches) {
        binding.action()
        return
      }
    }
  })
}
