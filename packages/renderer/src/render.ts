import { reconcile, flushEffects, scheduleUpdate } from '@nodeui/core'
import type { VNode, Fiber } from '@nodeui/core'
import { ScreenBuffer } from './buffer.js'
import { computeLayout } from './layout.js'
import { paintFibers } from './painter.js'
import { diff, renderFull } from './differ.js'
import { ansi } from './ansi.js'
import { setupInput } from './input.js'

export interface RenderOptions {
  /** Override terminal width (defaults to process.stdout.columns). */
  width?: number
  /** Override terminal height (defaults to process.stdout.rows). */
  height?: number
  /** Write output to a custom stream (defaults to process.stdout). */
  stdout?: NodeJS.WriteStream
  /** Exit the process when Ctrl+C is pressed (default: true). */
  exitOnCtrlC?: boolean
  /** Use alternate screen buffer (default: true for interactive apps). */
  alternateScreen?: boolean
}

export interface RenderInstance {
  /** Trigger a full re-render immediately. */
  rerender(vnode: VNode): Promise<void>
  /** Clean up and restore terminal state. */
  unmount(): void
}

/**
 * Mount a VNode tree to the terminal. Handles the full lifecycle:
 * reconciliation → layout → paint → diff → ANSI output.
 *
 * @example
 * const instance = render(<App />)
 * // Later:
 * instance.unmount()
 */
export function render(vnode: VNode, options: RenderOptions = {}): RenderInstance {
  const stdout = options.stdout ?? process.stdout
  const exitOnCtrlC = options.exitOnCtrlC ?? true
  const alternateScreen = options.alternateScreen ?? true

  let width = options.width ?? stdout.columns ?? 80
  let height = options.height ?? stdout.rows ?? 24
  let previousBuffer: ScreenBuffer | null = null
  let previousRoot: Fiber | null = null
  let currentVNode = vnode
  let mounted = false

  // Setup input handling
  const cleanupInput = setupInput()

  // Handle Ctrl+C
  if (exitOnCtrlC) {
    process.on('SIGINT', unmount)
  }

  // Handle terminal resize
  function onResize(): void {
    width = stdout.columns ?? 80
    height = stdout.rows ?? 24
    void doRender(currentVNode)
  }
  stdout.on('resize', onResize)

  // Alternate screen
  if (alternateScreen) {
    stdout.write(ansi.altScreenOn())
    stdout.write(ansi.hideCursor())
  }
  stdout.write(ansi.clearScreen())

  async function doRender(node: VNode): Promise<void> {
    currentVNode = node

    // Attach re-render callback to fibers (used by useState setter)
    const rerenderCallback = () => void doRender(currentVNode)

    // Reconcile
    const rootFiber = reconcile(node, previousRoot, (committed: Fiber) => {
      // Attach callback to all fibers in the tree for useState
      attachRerenderCallback(committed, rerenderCallback)
    })

    // Layout
    await computeLayout(rootFiber, width, height)

    // Paint to new buffer
    const newBuffer = new ScreenBuffer(width, height)
    paintFibers(rootFiber, newBuffer)

    // Output to terminal
    if (!mounted || previousBuffer === null) {
      stdout.write(renderFull(newBuffer))
      mounted = true
    } else {
      const { output } = diff(previousBuffer, newBuffer)
      if (output.length > 0) {
        stdout.write(output)
      }
    }

    previousBuffer = newBuffer
    previousRoot = rootFiber

    // Run effects after paint
    flushEffects(rootFiber)
  }

  function unmount(): void {
    cleanupInput()
    stdout.off('resize', onResize)
    if (exitOnCtrlC) process.off('SIGINT', unmount)

    if (alternateScreen) {
      stdout.write(ansi.altScreenOff())
      stdout.write(ansi.showCursor())
    }
  }

  // Initial render
  void doRender(vnode)

  return {
    rerender: (newVNode: VNode) => doRender(newVNode),
    unmount,
  }
}

// ─── Internal: attach rerender callback to all fibers ─────────────────────────

function attachRerenderCallback(fiber: Fiber, callback: () => void): void {
  fiber._rerenderCallback = callback
  let child = fiber.child
  while (child) {
    attachRerenderCallback(child, callback)
    child = child.sibling
  }
}
