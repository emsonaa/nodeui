import { reconcile, flushEffects } from '@nodeui/core'
import type { VNode, Fiber } from '@nodeui/core'
import { ScreenBuffer } from './buffer.js'
import { computeLayout } from './layout.js'
import { paintFibers } from './painter.js'
import { renderFull } from './differ.js'

/**
 * Render a VNode to a plain string (strips all ANSI codes).
 * Useful for snapshot testing without a real terminal.
 */
export async function renderToString(
  vnode: VNode,
  options: { width?: number; height?: number } = {},
): Promise<string> {
  const width = options.width ?? 80
  const height = options.height ?? 24

  const root = reconcile(vnode, null, () => undefined)
  await computeLayout(root, width, height)
  const buffer = new ScreenBuffer(width, height)
  paintFibers(root, buffer)
  flushEffects(root)

  return bufferToString(buffer)
}

/**
 * Render a VNode to an ANSI string.
 * Useful for visual snapshot testing.
 */
export async function renderToAnsi(
  vnode: VNode,
  options: { width?: number; height?: number } = {},
): Promise<string> {
  const width = options.width ?? 80
  const height = options.height ?? 24

  const root = reconcile(vnode, null, () => undefined)
  await computeLayout(root, width, height)
  const buffer = new ScreenBuffer(width, height)
  paintFibers(root, buffer)
  flushEffects(root)

  return renderFull(buffer)
}

function bufferToString(buffer: ScreenBuffer): string {
  const lines: string[] = []
  for (let y = 0; y < buffer.height; y++) {
    let line = ''
    for (let x = 0; x < buffer.width; x++) {
      line += buffer.get(x, y).char
    }
    lines.push(line.trimEnd())
  }
  return lines.join('\n').trimEnd()
}

/**
 * A lightweight hook test helper. Renders a component that calls hooks
 * and returns the captured hook values.
 */
export async function renderHook<T>(
  hookFn: () => T,
): Promise<{ result: T; rerender: () => Promise<void> }> {
  let capturedValue: T | undefined

  const TestComponent = (): VNode => {
    capturedValue = hookFn()
    return { type: 'box', key: null, props: {} }
  }

  const vnode: VNode = { type: TestComponent, key: null, props: {} }
  await renderToString(vnode)

  return {
    result: capturedValue!,
    rerender: async () => {
      await renderToString(vnode)
    },
  }
}
